import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ANIMALS, BRAND, isValidAnimalSlug, type AnimalSlug } from "./constants";
import type { SourceLink } from "./feed-seed-data";
import { hashPassword } from "./password";

export type CatalogueGroup = "general" | "bharda_pashu_khadya";
export type VerificationStatus = "verified" | "pending_verification";

export interface AnimalCategoryRecord {
  slug: AnimalSlug;
  name: string;
  marathiName: string;
  shortDescription: string;
  heroImageUrl: string | null;
  sortOrder: number;
  updatedAt: string;
}

/** Product record — STRICTLY NO price, MRP, discount, or estimated price fields. */
export interface ProductRecord {
  id: string;
  /** Legacy primary slug (first assigned animal or null if pending assignment). */
  animalSlug: AnimalSlug | null;
  /** Proper many-to-many assigned animal categories (deduplicated). */
  animalSlugs: AnimalSlug[];
  catalogueGroup: CatalogueGroup;
  name: string;
  nameMr: string;
  nameHi: string;
  description: string;
  descriptionMr: string;
  descriptionHi: string;
  benefitsEn: string;
  benefitsMr: string;
  benefitsHi: string;
  precautionsEn: string;
  precautionsMr: string;
  precautionsHi: string;
  storageEn: string;
  storageMr: string;
  storageHi: string;
  nutritionNotes: string;
  sourceUrls: SourceLink[];
  verificationStatus: VerificationStatus;
  /** Optional product image URL (empty string = show theme placeholder). */
  imageUrl: string;
  isPublished: boolean;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  nameMr?: string;
  nameHi?: string;
  description: string;
  descriptionMr?: string;
  descriptionHi?: string;
  benefitsEn?: string;
  benefitsMr?: string;
  benefitsHi?: string;
  precautionsEn?: string;
  precautionsMr?: string;
  precautionsHi?: string;
  storageEn?: string;
  storageMr?: string;
  storageHi?: string;
  nutritionNotes?: string;
  sourceUrls?: SourceLink[];
  verificationStatus?: VerificationStatus;
  animalSlugs: AnimalSlug[];
  catalogueGroup?: CatalogueGroup;
  imageUrl?: string;
  isPublished: boolean;
  isAvailable: boolean;
}

export interface GalleryImageRecord {
  id: string;
  imageUrl: string;
  caption: string;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface ContactSettings {
  businessName: string;
  marathiName: string;
  tagline: string;
  phones: string[];
  whatsappNumber: string;
  address: string;
  googleMapsUrl: string;
  businessHours: string;
}

export interface SiteMediaSettings {
  heroImageUrl: string;
  aboutImageUrl: string;
}

export interface AdminUserRecord {
  id: string;
  username: string;
  passwordHash: string;
  role: "admin";
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  unpublishedProducts: number;
  availableProducts: number;
  unavailableProducts: number;
  galleryCount: number;
  byCategory: Record<AnimalSlug, number>;
  bhardaCount: number;
}

const DEFAULT_CONTACT: ContactSettings = {
  businessName: BRAND.name,
  marathiName: BRAND.marathiName,
  tagline: BRAND.description,
  phones: [...BRAND.phones],
  whatsappNumber: BRAND.defaultWhatsapp,
  address: "",
  googleMapsUrl: "",
  businessHours: "",
};

const DEFAULT_SITE_MEDIA: SiteMediaSettings = {
  heroImageUrl: "",
  aboutImageUrl: "",
};

function isSupabaseEnabled(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

let cachedSupabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!cachedSupabase) {
    cachedSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return cachedSupabase;
}

function dedupeAnimals(slugs: readonly string[]): AnimalSlug[] {
  const seen = new Set<AnimalSlug>();
  for (const s of slugs) {
    if (isValidAnimalSlug(s)) seen.add(s);
  }
  return [...seen];
}

function parseSourceUrls(raw: unknown): SourceLink[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter(
      (item): item is SourceLink =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as SourceLink).label === "string" &&
        typeof (item as SourceLink).url === "string",
    );
  }
  if (typeof raw === "string") {
    try {
      return parseSourceUrls(JSON.parse(raw));
    } catch {
      return [];
    }
  }
  return [];
}

// ============================================================================
// Self-Contained Local SQLite Database (Node built-in node:sqlite)
// Non-destructive migrations protect all existing products and images!
// ============================================================================
const globalForDb = globalThis as unknown as {
  __lalitaSqliteDb?: DatabaseSync;
  __lalitaAdminBootstrapped?: boolean;
};

function ensureSqliteColumns(db: DatabaseSync): void {
  const cols = db
    .prepare("PRAGMA table_info(products)")
    .all() as { name: string }[];
  const existing = new Set(cols.map((c) => c.name));

  const additions: [string, string][] = [
    ["catalogue_group", "TEXT NOT NULL DEFAULT 'general'"],
    ["name_mr", "TEXT NOT NULL DEFAULT ''"],
    ["name_hi", "TEXT NOT NULL DEFAULT ''"],
    ["description_mr", "TEXT NOT NULL DEFAULT ''"],
    ["description_hi", "TEXT NOT NULL DEFAULT ''"],
    ["benefits_en", "TEXT NOT NULL DEFAULT ''"],
    ["benefits_mr", "TEXT NOT NULL DEFAULT ''"],
    ["benefits_hi", "TEXT NOT NULL DEFAULT ''"],
    ["precautions_en", "TEXT NOT NULL DEFAULT ''"],
    ["precautions_mr", "TEXT NOT NULL DEFAULT ''"],
    ["precautions_hi", "TEXT NOT NULL DEFAULT ''"],
    ["storage_en", "TEXT NOT NULL DEFAULT ''"],
    ["storage_mr", "TEXT NOT NULL DEFAULT ''"],
    ["storage_hi", "TEXT NOT NULL DEFAULT ''"],
    ["nutrition_notes", "TEXT NOT NULL DEFAULT ''"],
    ["source_urls", "TEXT NOT NULL DEFAULT '[]'"],
    ["verification_status", "TEXT NOT NULL DEFAULT 'verified'"],
  ];

  for (const [col, def] of additions) {
    if (!existing.has(col)) {
      db.exec(`ALTER TABLE products ADD COLUMN ${col} ${def};`);
    }
  }
}

function getSqlite(): DatabaseSync {
  if (globalForDb.__lalitaSqliteDb) {
    return globalForDb.__lalitaSqliteDb;
  }

  const dataDir = path.join(process.cwd(), ".data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, "lalita.db");
  const req = createRequire(import.meta.url);
  const { DatabaseSync: SqliteDatabaseSync } = req("node:sqlite") as {
    DatabaseSync: new (filePath: string) => DatabaseSync;
  };
  const db = new SqliteDatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS animal_categories (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      marathi_name TEXT NOT NULL,
      short_description TEXT NOT NULL DEFAULT '',
      hero_image_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      animal_slug TEXT,
      catalogue_group TEXT NOT NULL DEFAULT 'general',
      name TEXT NOT NULL,
      name_mr TEXT NOT NULL DEFAULT '',
      name_hi TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      description_mr TEXT NOT NULL DEFAULT '',
      description_hi TEXT NOT NULL DEFAULT '',
      benefits_en TEXT NOT NULL DEFAULT '',
      benefits_mr TEXT NOT NULL DEFAULT '',
      benefits_hi TEXT NOT NULL DEFAULT '',
      precautions_en TEXT NOT NULL DEFAULT '',
      precautions_mr TEXT NOT NULL DEFAULT '',
      precautions_hi TEXT NOT NULL DEFAULT '',
      storage_en TEXT NOT NULL DEFAULT '',
      storage_mr TEXT NOT NULL DEFAULT '',
      storage_hi TEXT NOT NULL DEFAULT '',
      nutrition_notes TEXT NOT NULL DEFAULT '',
      source_urls TEXT NOT NULL DEFAULT '[]',
      verification_status TEXT NOT NULL DEFAULT 'verified',
      image_url TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_animals (
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      animal_slug TEXT NOT NULL REFERENCES animal_categories(slug) ON DELETE RESTRICT,
      PRIMARY KEY (product_id, animal_slug)
    );

    CREATE INDEX IF NOT EXISTS idx_products_animal ON products(animal_slug);
    CREATE INDEX IF NOT EXISTS idx_products_group ON products(catalogue_group);
    CREATE INDEX IF NOT EXISTS idx_product_animals_slug ON product_animals(animal_slug);

    CREATE TABLE IF NOT EXISTS gallery_images (
      id TEXT PRIMARY KEY,
      image_url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Safe non-destructive upgrade for pre-existing tables
  ensureSqliteColumns(db);

  // Backfill product_animals from existing products (never alters existing rows!)
  db.exec(`
    INSERT OR IGNORE INTO product_animals (product_id, animal_slug)
    SELECT id, animal_slug FROM products
    WHERE animal_slug IS NOT NULL AND animal_slug IN ('cow','horses','goats','sheep','hens','buffaloes');
  `);

  const now = new Date().toISOString();
  const insertCat = db.prepare(`
    INSERT OR IGNORE INTO animal_categories
      (slug, name, marathi_name, short_description, hero_image_url, sort_order, updated_at)
    VALUES (?, ?, ?, ?, NULL, ?, ?)
  `);
  ANIMALS.forEach((animal, index) => {
    insertCat.run(
      animal.slug,
      animal.name,
      animal.marathiName,
      animal.defaultDescription,
      index + 1,
      now,
    );
  });

  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)
  `);
  insertSetting.run("contact", JSON.stringify(DEFAULT_CONTACT), now);
  insertSetting.run("site_media", JSON.stringify(DEFAULT_SITE_MEDIA), now);

  globalForDb.__lalitaSqliteDb = db;
  return db;
}

export async function ensureAdminBootstrapped(): Promise<void> {
  if (globalForDb.__lalitaAdminBootstrapped) return;
  const username = process.env.ADMIN_USERNAME?.trim();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!username || !initialPassword) {
    globalForDb.__lalitaAdminBootstrapped = true;
    return;
  }

  const now = new Date().toISOString();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data: existing } = await sb.from("admin_users").select("id").limit(1);
    if (!existing || existing.length === 0) {
      await sb.from("admin_users").insert({
        username,
        password_hash: hashPassword(initialPassword),
        role: "admin",
        created_at: now,
        updated_at: now,
      });
    }
    globalForDb.__lalitaAdminBootstrapped = true;
    return;
  }

  const db = getSqlite();
  const row = db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get() as {
    cnt: number;
  };
  if (row.cnt === 0) {
    db.prepare(
      `INSERT INTO admin_users (id, username, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, 'admin', ?, ?)`,
    ).run(crypto.randomUUID(), username, hashPassword(initialPassword), now, now);
  }
  globalForDb.__lalitaAdminBootstrapped = true;
}

// ============================================================================
// Row mappers
// ============================================================================
function mapCategoryRow(row: Record<string, unknown>): AnimalCategoryRecord {
  return {
    slug: String(row.slug) as AnimalSlug,
    name: String(row.name),
    marathiName: String(row.marathi_name),
    shortDescription: String(row.short_description ?? ""),
    heroImageUrl: row.hero_image_url ? String(row.hero_image_url) : null,
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function mapProductRow(
  row: Record<string, unknown>,
  assignedSlugs: AnimalSlug[],
): ProductRecord {
  const legacySlug =
    row.animal_slug && isValidAnimalSlug(String(row.animal_slug))
      ? (String(row.animal_slug) as AnimalSlug)
      : null;
  const mergedSlugs = dedupeAnimals(
    assignedSlugs.length > 0
      ? assignedSlugs
      : legacySlug
        ? [legacySlug]
        : [],
  );

  return {
    id: String(row.id),
    animalSlug: mergedSlugs[0] ?? legacySlug ?? null,
    animalSlugs: mergedSlugs,
    catalogueGroup:
      row.catalogue_group === "bharda_pashu_khadya"
        ? "bharda_pashu_khadya"
        : "general",
    name: String(row.name),
    nameMr: String(row.name_mr ?? ""),
    nameHi: String(row.name_hi ?? ""),
    description: String(row.description ?? ""),
    descriptionMr: String(row.description_mr ?? ""),
    descriptionHi: String(row.description_hi ?? ""),
    benefitsEn: String(row.benefits_en ?? ""),
    benefitsMr: String(row.benefits_mr ?? ""),
    benefitsHi: String(row.benefits_hi ?? ""),
    precautionsEn: String(row.precautions_en ?? ""),
    precautionsMr: String(row.precautions_mr ?? ""),
    precautionsHi: String(row.precautions_hi ?? ""),
    storageEn: String(row.storage_en ?? ""),
    storageMr: String(row.storage_mr ?? ""),
    storageHi: String(row.storage_hi ?? ""),
    nutritionNotes: String(row.nutrition_notes ?? ""),
    sourceUrls: parseSourceUrls(row.source_urls),
    verificationStatus:
      row.verification_status === "pending_verification"
        ? "pending_verification"
        : "verified",
    imageUrl: row.image_url ? String(row.image_url) : "",
    isPublished: Boolean(row.is_published),
    isAvailable: Boolean(row.is_available),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function mapGalleryRow(row: Record<string, unknown>): GalleryImageRecord {
  return {
    id: String(row.id),
    imageUrl: String(row.image_url),
    caption: String(row.caption ?? ""),
    isPublished: Boolean(row.is_published),
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: String(row.created_at ?? ""),
  };
}

// ============================================================================
// Categories
// ============================================================================
export async function listCategories(): Promise<AnimalCategoryRecord[]> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("animal_categories")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapCategoryRow);
  }
  const db = getSqlite();
  const rows = db
    .prepare("SELECT * FROM animal_categories ORDER BY sort_order ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapCategoryRow);
}

export async function getCategoryBySlug(
  slug: AnimalSlug,
): Promise<AnimalCategoryRecord | null> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("animal_categories")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    return data ? mapCategoryRow(data) : null;
  }
  const db = getSqlite();
  const row = db
    .prepare("SELECT * FROM animal_categories WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapCategoryRow(row) : null;
}

export async function updateCategory(
  slug: AnimalSlug,
  input: {
    name?: string;
    marathiName?: string;
    shortDescription?: string;
    heroImageUrl?: string | null;
  },
): Promise<AnimalCategoryRecord | null> {
  const existing = await getCategoryBySlug(slug);
  if (!existing) return null;
  const now = new Date().toISOString();
  const next = {
    name: input.name ?? existing.name,
    marathi_name: input.marathiName ?? existing.marathiName,
    short_description: input.shortDescription ?? existing.shortDescription,
    hero_image_url:
      input.heroImageUrl === undefined
        ? existing.heroImageUrl
        : input.heroImageUrl || null,
    updated_at: now,
  };

  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("animal_categories")
      .update(next)
      .eq("slug", slug)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapCategoryRow(data);
  }

  const db = getSqlite();
  db.prepare(
    `UPDATE animal_categories
     SET name = ?, marathi_name = ?, short_description = ?, hero_image_url = ?, updated_at = ?
     WHERE slug = ?`,
  ).run(
    next.name,
    next.marathi_name,
    next.short_description,
    next.hero_image_url,
    now,
    slug,
  );
  return getCategoryBySlug(slug);
}

// ============================================================================
// Products (Many-to-Many with animal_categories, optional images, NO prices)
// ============================================================================
function sortPhotosFirst(products: ProductRecord[]): ProductRecord[] {
  return [...products].sort((a, b) => {
    const aHas = a.imageUrl.trim().length > 0 ? 1 : 0;
    const bHas = b.imageUrl.trim().length > 0 ? 1 : 0;
    return bHas - aHas;
  });
}

export async function listProducts(options?: {
  animalSlug?: AnimalSlug;
  catalogueGroup?: CatalogueGroup;
  publishedOnly?: boolean;
}): Promise<ProductRecord[]> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    let query = sb
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (options?.publishedOnly) {
      query = query.eq("is_published", true);
    }
    if (options?.catalogueGroup) {
      query = query.eq("catalogue_group", options.catalogueGroup);
    }
    const { data: prodRows, error } = await query;
    if (error) throw new Error(error.message);
    const { data: linkRows } = await sb
      .from("product_animals")
      .select("product_id, animal_slug");

    const map = new Map<string, AnimalSlug[]>();
    for (const row of linkRows ?? []) {
      const pid = String(row.product_id);
      const slug = String(row.animal_slug);
      if (isValidAnimalSlug(slug)) {
        const list = map.get(pid) ?? [];
        list.push(slug);
        map.set(pid, list);
      }
    }

    let products = (prodRows ?? []).map((row) =>
      mapProductRow(row, map.get(String(row.id)) ?? []),
    );
    if (options?.animalSlug) {
      products = products.filter((p) =>
        p.animalSlugs.includes(options.animalSlug!),
      );
    }
    return sortPhotosFirst(products);
  }

  const db = getSqlite();
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (options?.publishedOnly) {
    clauses.push("p.is_published = 1");
  }
  if (options?.catalogueGroup) {
    clauses.push("p.catalogue_group = ?");
    params.push(options.catalogueGroup);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT p.* FROM products p ${where} ORDER BY p.created_at DESC`)
    .all(...params) as Record<string, unknown>[];

  const linkRows = db
    .prepare("SELECT product_id, animal_slug FROM product_animals")
    .all() as { product_id: string; animal_slug: string }[];

  const map = new Map<string, AnimalSlug[]>();
  for (const link of linkRows) {
    if (isValidAnimalSlug(link.animal_slug)) {
      const list = map.get(link.product_id) ?? [];
      list.push(link.animal_slug);
      map.set(link.product_id, list);
    }
  }

  let products = rows.map((row) =>
    mapProductRow(row, map.get(String(row.id)) ?? []),
  );
  if (options?.animalSlug) {
    products = products.filter((p) =>
      p.animalSlugs.includes(options.animalSlug!),
    );
  }
  return sortPhotosFirst(products);
}

export async function getProductById(id: string): Promise<ProductRecord | null> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!data) return null;
    const { data: links } = await sb
      .from("product_animals")
      .select("animal_slug")
      .eq("product_id", id);
    const slugs = (links ?? []).map((l) => String(l.animal_slug) as AnimalSlug);
    return mapProductRow(data, slugs);
  }
  const db = getSqlite();
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const links = db
    .prepare("SELECT animal_slug FROM product_animals WHERE product_id = ?")
    .all(id) as { animal_slug: string }[];
  return mapProductRow(
    row,
    links.map((l) => l.animal_slug as AnimalSlug),
  );
}

export async function createProduct(input: ProductInput): Promise<ProductRecord> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const slugs = dedupeAnimals(input.animalSlugs ?? []);
  const primarySlug = slugs[0] ?? null;

  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb.from("products").insert({
      id,
      animal_slug: primarySlug,
      catalogue_group: input.catalogueGroup ?? "general",
      name: input.name,
      name_mr: input.nameMr ?? "",
      name_hi: input.nameHi ?? "",
      description: input.description,
      description_mr: input.descriptionMr ?? "",
      description_hi: input.descriptionHi ?? "",
      benefits_en: input.benefitsEn ?? "",
      benefits_mr: input.benefitsMr ?? "",
      benefits_hi: input.benefitsHi ?? "",
      precautions_en: input.precautionsEn ?? "",
      precautions_mr: input.precautionsMr ?? "",
      precautions_hi: input.precautionsHi ?? "",
      storage_en: input.storageEn ?? "",
      storage_mr: input.storageMr ?? "",
      storage_hi: input.storageHi ?? "",
      nutrition_notes: input.nutritionNotes ?? "",
      source_urls: input.sourceUrls ?? [],
      verification_status: input.verificationStatus ?? "verified",
      image_url: input.imageUrl ?? "",
      is_published: input.isPublished,
      is_available: input.isAvailable,
      created_at: now,
      updated_at: now,
    });
    if (error) throw new Error(error.message);

    if (slugs.length > 0) {
      await sb.from("product_animals").insert(
        slugs.map((s) => ({ product_id: id, animal_slug: s })),
      );
    }
    return (await getProductById(id))!;
  }

  const db = getSqlite();
  db.prepare(
    `INSERT INTO products (
      id, animal_slug, catalogue_group,
      name, name_mr, name_hi,
      description, description_mr, description_hi,
      benefits_en, benefits_mr, benefits_hi,
      precautions_en, precautions_mr, precautions_hi,
      storage_en, storage_mr, storage_hi,
      nutrition_notes, source_urls, verification_status,
      image_url, is_published, is_available, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    primarySlug,
    input.catalogueGroup ?? "general",
    input.name,
    input.nameMr ?? "",
    input.nameHi ?? "",
    input.description,
    input.descriptionMr ?? "",
    input.descriptionHi ?? "",
    input.benefitsEn ?? "",
    input.benefitsMr ?? "",
    input.benefitsHi ?? "",
    input.precautionsEn ?? "",
    input.precautionsMr ?? "",
    input.precautionsHi ?? "",
    input.storageEn ?? "",
    input.storageMr ?? "",
    input.storageHi ?? "",
    input.nutritionNotes ?? "",
    JSON.stringify(input.sourceUrls ?? []),
    input.verificationStatus ?? "verified",
    input.imageUrl ?? "",
    input.isPublished ? 1 : 0,
    input.isAvailable ? 1 : 0,
    now,
    now,
  );

  const insertLink = db.prepare(
    "INSERT OR IGNORE INTO product_animals (product_id, animal_slug) VALUES (?, ?)",
  );
  for (const s of slugs) {
    insertLink.run(id, s);
  }
  return (await getProductById(id))!;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
): Promise<ProductRecord | null> {
  const existing = await getProductById(id);
  if (!existing) return null;
  const now = new Date().toISOString();

  const nextSlugs =
    input.animalSlugs !== undefined
      ? dedupeAnimals(input.animalSlugs)
      : existing.animalSlugs;
  const nextPrimarySlug = nextSlugs[0] ?? null;

  const next = {
    animal_slug: nextPrimarySlug,
    catalogue_group: input.catalogueGroup ?? existing.catalogueGroup,
    name: input.name ?? existing.name,
    name_mr: input.nameMr ?? existing.nameMr,
    name_hi: input.nameHi ?? existing.nameHi,
    description: input.description ?? existing.description,
    description_mr: input.descriptionMr ?? existing.descriptionMr,
    description_hi: input.descriptionHi ?? existing.descriptionHi,
    benefits_en: input.benefitsEn ?? existing.benefitsEn,
    benefits_mr: input.benefitsMr ?? existing.benefitsMr,
    benefits_hi: input.benefitsHi ?? existing.benefitsHi,
    precautions_en: input.precautionsEn ?? existing.precautionsEn,
    precautions_mr: input.precautionsMr ?? existing.precautionsMr,
    precautions_hi: input.precautionsHi ?? existing.precautionsHi,
    storage_en: input.storageEn ?? existing.storageEn,
    storage_mr: input.storageMr ?? existing.storageMr,
    storage_hi: input.storageHi ?? existing.storageHi,
    nutrition_notes: input.nutritionNotes ?? existing.nutritionNotes,
    source_urls: input.sourceUrls ?? existing.sourceUrls,
    verification_status:
      input.verificationStatus ?? existing.verificationStatus,
    image_url: input.imageUrl !== undefined ? input.imageUrl : existing.imageUrl,
    is_published: input.isPublished ?? existing.isPublished,
    is_available: input.isAvailable ?? existing.isAvailable,
    updated_at: now,
  };

  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb.from("products").update(next).eq("id", id);
    if (error) throw new Error(error.message);

    if (input.animalSlugs !== undefined) {
      await sb.from("product_animals").delete().eq("product_id", id);
      if (nextSlugs.length > 0) {
        await sb.from("product_animals").insert(
          nextSlugs.map((s) => ({ product_id: id, animal_slug: s })),
        );
      }
    }
    return getProductById(id);
  }

  const db = getSqlite();
  db.prepare(
    `UPDATE products SET
      animal_slug = ?, catalogue_group = ?,
      name = ?, name_mr = ?, name_hi = ?,
      description = ?, description_mr = ?, description_hi = ?,
      benefits_en = ?, benefits_mr = ?, benefits_hi = ?,
      precautions_en = ?, precautions_mr = ?, precautions_hi = ?,
      storage_en = ?, storage_mr = ?, storage_hi = ?,
      nutrition_notes = ?, source_urls = ?, verification_status = ?,
      image_url = ?, is_published = ?, is_available = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    next.animal_slug,
    next.catalogue_group,
    next.name,
    next.name_mr,
    next.name_hi,
    next.description,
    next.description_mr,
    next.description_hi,
    next.benefits_en,
    next.benefits_mr,
    next.benefits_hi,
    next.precautions_en,
    next.precautions_mr,
    next.precautions_hi,
    next.storage_en,
    next.storage_mr,
    next.storage_hi,
    next.nutrition_notes,
    JSON.stringify(next.source_urls),
    next.verification_status,
    next.image_url,
    next.is_published ? 1 : 0,
    next.is_available ? 1 : 0,
    now,
    id,
  );

  if (input.animalSlugs !== undefined) {
    db.prepare("DELETE FROM product_animals WHERE product_id = ?").run(id);
    const insertLink = db.prepare(
      "INSERT OR IGNORE INTO product_animals (product_id, animal_slug) VALUES (?, ?)",
    );
    for (const s of nextSlugs) {
      insertLink.run(id, s);
    }
  }
  return getProductById(id);
}

export async function deleteProduct(id: string): Promise<ProductRecord | null> {
  const existing = await getProductById(id);
  if (!existing) return null;
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return existing;
  }
  const db = getSqlite();
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return existing;
}

// ============================================================================
// Gallery images
// ============================================================================
export async function listGalleryImages(options?: {
  publishedOnly?: boolean;
}): Promise<GalleryImageRecord[]> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    let query = sb
      .from("gallery_images")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (options?.publishedOnly) {
      query = query.eq("is_published", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapGalleryRow);
  }
  const db = getSqlite();
  const where = options?.publishedOnly ? "WHERE is_published = 1" : "";
  const rows = db
    .prepare(
      `SELECT * FROM gallery_images ${where} ORDER BY sort_order ASC, created_at DESC`,
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapGalleryRow);
}

export async function addGalleryImage(input: {
  imageUrl: string;
  caption: string;
  isPublished: boolean;
}): Promise<GalleryImageRecord> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("gallery_images")
      .insert({
        id,
        image_url: input.imageUrl,
        caption: input.caption,
        is_published: input.isPublished,
        sort_order: 0,
        created_at: now,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapGalleryRow(data);
  }

  const db = getSqlite();
  db.prepare(
    `INSERT INTO gallery_images (id, image_url, caption, is_published, sort_order, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`,
  ).run(id, input.imageUrl, input.caption, input.isPublished ? 1 : 0, now);

  const row = db
    .prepare("SELECT * FROM gallery_images WHERE id = ?")
    .get(id) as Record<string, unknown>;
  return mapGalleryRow(row);
}

export async function deleteGalleryImage(
  id: string,
): Promise<GalleryImageRecord | null> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data: existing } = await sb
      .from("gallery_images")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!existing) return null;
    await sb.from("gallery_images").delete().eq("id", id);
    return mapGalleryRow(existing);
  }
  const db = getSqlite();
  const existing = db
    .prepare("SELECT * FROM gallery_images WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!existing) return null;
  db.prepare("DELETE FROM gallery_images WHERE id = ?").run(id);
  return mapGalleryRow(existing);
}

// ============================================================================
// Site Settings (Contact & Site Media)
// ============================================================================
export async function getContactSettings(): Promise<ContactSettings> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("site_settings")
      .select("value")
      .eq("key", "contact")
      .maybeSingle();
    if (!data?.value) return { ...DEFAULT_CONTACT, phones: [...DEFAULT_CONTACT.phones] };
    return { ...DEFAULT_CONTACT, ...(data.value as Partial<ContactSettings>) };
  }
  const db = getSqlite();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'contact'")
    .get() as { value: string } | undefined;
  if (!row) return { ...DEFAULT_CONTACT, phones: [...DEFAULT_CONTACT.phones] };
  try {
    return { ...DEFAULT_CONTACT, ...(JSON.parse(row.value) as Partial<ContactSettings>) };
  } catch {
    return { ...DEFAULT_CONTACT, phones: [...DEFAULT_CONTACT.phones] };
  }
}

export async function updateContactSettings(
  settings: ContactSettings,
): Promise<ContactSettings> {
  const now = new Date().toISOString();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb.from("site_settings").upsert({
      key: "contact",
      value: settings,
      updated_at: now,
    });
    if (error) throw new Error(error.message);
    return settings;
  }
  const db = getSqlite();
  db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ('contact', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(JSON.stringify(settings), now);
  return settings;
}

export async function getSiteMediaSettings(): Promise<SiteMediaSettings> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("site_settings")
      .select("value")
      .eq("key", "site_media")
      .maybeSingle();
    if (!data?.value) return { ...DEFAULT_SITE_MEDIA };
    return { ...DEFAULT_SITE_MEDIA, ...(data.value as Partial<SiteMediaSettings>) };
  }
  const db = getSqlite();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'site_media'")
    .get() as { value: string } | undefined;
  if (!row) return { ...DEFAULT_SITE_MEDIA };
  try {
    return { ...DEFAULT_SITE_MEDIA, ...(JSON.parse(row.value) as Partial<SiteMediaSettings>) };
  } catch {
    return { ...DEFAULT_SITE_MEDIA };
  }
}

export async function updateSiteMediaSettings(
  settings: SiteMediaSettings,
): Promise<SiteMediaSettings> {
  const now = new Date().toISOString();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb.from("site_settings").upsert({
      key: "site_media",
      value: settings,
      updated_at: now,
    });
    if (error) throw new Error(error.message);
    return settings;
  }
  const db = getSqlite();
  db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ('site_media', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(JSON.stringify(settings), now);
  return settings;
}

// ============================================================================
// Dashboard Stats (counts every assigned animal accurately!)
// ============================================================================
export async function getDashboardStats(): Promise<DashboardStats> {
  const [products, gallery] = await Promise.all([
    listProducts(),
    listGalleryImages(),
  ]);
  const byCategory: Record<AnimalSlug, number> = {
    cow: 0,
    horses: 0,
    goats: 0,
    sheep: 0,
    hens: 0,
    buffaloes: 0,
  };
  let publishedProducts = 0;
  let unpublishedProducts = 0;
  let availableProducts = 0;
  let unavailableProducts = 0;
  let bhardaCount = 0;

  for (const p of products) {
    for (const slug of p.animalSlugs) {
      byCategory[slug] = (byCategory[slug] ?? 0) + 1;
    }
    if (p.catalogueGroup === "bharda_pashu_khadya") bhardaCount++;
    if (p.isPublished) publishedProducts++;
    else unpublishedProducts++;
    if (p.isAvailable) availableProducts++;
    else unavailableProducts++;
  }

  return {
    totalProducts: products.length,
    publishedProducts,
    unpublishedProducts,
    availableProducts,
    unavailableProducts,
    galleryCount: gallery.length,
    byCategory,
    bhardaCount,
  };
}

// ============================================================================
// Admin Users & Sessions
// ============================================================================
export async function getAdminByUsername(
  username: string,
): Promise<AdminUserRecord | null> {
  await ensureAdminBootstrapped();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("admin_users")
      .select("*")
      .eq("username", username)
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      username: String(data.username),
      passwordHash: String(data.password_hash),
      role: "admin",
      createdAt: String(data.created_at),
      updatedAt: String(data.updated_at),
    };
  }
  const db = getSqlite();
  const row = db
    .prepare("SELECT * FROM admin_users WHERE username = ? COLLATE NOCASE")
    .get(username) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    username: String(row.username),
    passwordHash: String(row.password_hash),
    role: "admin",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getAdminById(id: string): Promise<AdminUserRecord | null> {
  await ensureAdminBootstrapped();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("admin_users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (!data) return null;
    return {
      id: String(data.id),
      username: String(data.username),
      passwordHash: String(data.password_hash),
      role: "admin",
      createdAt: String(data.created_at),
      updatedAt: String(data.updated_at),
    };
  }
  const db = getSqlite();
  const row = db
    .prepare("SELECT * FROM admin_users WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    username: String(row.username),
    passwordHash: String(row.password_hash),
    role: "admin",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function updateAdminPassword(
  adminId: string,
  newPasswordHash: string,
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb
      .from("admin_users")
      .update({ password_hash: newPasswordHash, updated_at: now })
      .eq("id", adminId);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getSqlite();
  db.prepare(
    "UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?",
  ).run(newPasswordHash, now, adminId);
}

export async function createAdminSession(
  tokenHash: string,
  adminId: string,
  expiresAtIso: string,
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { error } = await sb.from("admin_sessions").insert({
      token_hash: tokenHash,
      admin_id: adminId,
      expires_at: expiresAtIso,
      created_at: now,
    });
    if (error) throw new Error(error.message);
    return;
  }
  const db = getSqlite();
  db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(now);
  db.prepare(
    `INSERT INTO admin_sessions (token_hash, admin_id, expires_at, created_at)
     VALUES (?, ?, ?, ?)`,
  ).run(tokenHash, adminId, expiresAtIso, now);
}

export async function findValidAdminSession(
  tokenHash: string,
): Promise<{ adminId: string; username: string; role: "admin" } | null> {
  const now = new Date().toISOString();
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    const { data: session } = await sb
      .from("admin_sessions")
      .select("admin_id, expires_at")
      .eq("token_hash", tokenHash)
      .gt("expires_at", now)
      .maybeSingle();
    if (!session) return null;
    const admin = await getAdminById(String(session.admin_id));
    if (!admin) return null;
    return { adminId: admin.id, username: admin.username, role: "admin" };
  }
  const db = getSqlite();
  const row = db
    .prepare(
      `SELECT s.admin_id, u.username, u.role
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(tokenHash, now) as
    | { admin_id: string; username: string; role: "admin" }
    | undefined;
  if (!row) return null;
  return { adminId: row.admin_id, username: row.username, role: row.role };
}

export async function deleteAdminSession(tokenHash: string): Promise<void> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    await sb.from("admin_sessions").delete().eq("token_hash", tokenHash);
    return;
  }
  const db = getSqlite();
  db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").run(tokenHash);
}

export async function deleteOtherAdminSessions(
  adminId: string,
  keepTokenHash: string,
): Promise<void> {
  if (isSupabaseEnabled()) {
    const sb = getSupabase();
    await sb
      .from("admin_sessions")
      .delete()
      .eq("admin_id", adminId)
      .neq("token_hash", keepTokenHash);
    return;
  }
  const db = getSqlite();
  db.prepare(
    "DELETE FROM admin_sessions WHERE admin_id = ? AND token_hash != ?",
  ).run(adminId, keepTokenHash);
}
