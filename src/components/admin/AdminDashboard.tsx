"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  ImagePlus,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  Phone,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  ANIMAL_MAP,
  MAX_IMAGE_BYTES,
  type AnimalSlug,
} from "@/lib/constants";
import type {
  AnimalCategoryRecord,
  CatalogueGroup,
  ContactSettings,
  DashboardStats,
  GalleryImageRecord,
  ProductRecord,
  SiteMediaSettings,
  VerificationStatus,
} from "@/lib/db";
import type { SourceLink } from "@/lib/feed-seed-data";
import { ANIMAL_NAMES_I18N } from "@/lib/i18n";
import { useLanguage } from "../LanguageProvider";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { ProductImagePlaceholder } from "../ProductImagePlaceholder";

type TabId =
  | "overview"
  | "products"
  | "categories"
  | "gallery"
  | "contact"
  | "security";

interface AdminDashboardProps {
  adminUsername: string;
  initialStats: DashboardStats;
  initialProducts: ProductRecord[];
  initialCategories: AnimalCategoryRecord[];
  initialGallery: GalleryImageRecord[];
  initialContact: ContactSettings;
  initialSiteMedia: SiteMediaSettings;
}

const ORDERED_ANIMAL_SLUGS: AnimalSlug[] = [
  "cow",
  "buffaloes",
  "goats",
  "sheep",
  "horses",
  "hens",
];

export function AdminDashboard({
  adminUsername,
  initialStats,
  initialProducts,
  initialCategories,
  initialGallery,
  initialContact,
  initialSiteMedia,
}: AdminDashboardProps) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navTabs: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: t.admin.overview, icon: LayoutDashboard },
    { id: "products", label: t.admin.products, icon: Package },
    { id: "categories", label: t.admin.categories, icon: FolderKanban },
    { id: "gallery", label: t.admin.gallery, icon: Images },
    { id: "contact", label: t.admin.contact, icon: Phone },
    { id: "security", label: t.admin.security, icon: Lock },
  ];

  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [products, setProducts] = useState<ProductRecord[]>(initialProducts);
  const [categories, setCategories] = useState<AnimalCategoryRecord[]>(initialCategories);
  const [gallery, setGallery] = useState<GalleryImageRecord[]>(initialGallery);
  const [contact, setContact] = useState<ContactSettings>(initialContact);
  const [siteMedia, setSiteMedia] = useState<SiteMediaSettings>(initialSiteMedia);

  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  // Product form state (OPTIONAL image + multi-animal + trilingual + group + sources)
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodImageFile, setProdImageFile] = useState<File | null>(null);
  const [prodImagePreview, setProdImagePreview] = useState<string>("");
  const [prodExistingImageUrl, setProdExistingImageUrl] = useState<string>("");
  const [prodName, setProdName] = useState("");
  const [prodNameMr, setProdNameMr] = useState("");
  const [prodNameHi, setProdNameHi] = useState("");
  const [prodDescEn, setProdDescEn] = useState("");
  const [prodDescMr, setProdDescMr] = useState("");
  const [prodDescHi, setProdDescHi] = useState("");
  const [prodBenEn, setProdBenEn] = useState("");
  const [prodBenMr, setProdBenMr] = useState("");
  const [prodBenHi, setProdBenHi] = useState("");
  const [prodPrecEn, setProdPrecEn] = useState("");
  const [prodStorageEn, setProdStorageEn] = useState("");
  const [prodNutritionNotes, setProdNutritionNotes] = useState("");
  const [prodSources, setProdSources] = useState<SourceLink[]>([]);
  const [prodVerification, setProdVerification] =
    useState<VerificationStatus>("verified");
  const [prodAnimalSlugs, setProdAnimalSlugs] = useState<AnimalSlug[]>([]);
  const [prodGroup, setProdGroup] = useState<CatalogueGroup>("general");
  const [prodPublished, setProdPublished] = useState(true);
  const [prodAvailable, setProdAvailable] = useState(true);
  const [prodSaving, setProdSaving] = useState(false);
  const [filterCategory, setFilterCategory] = useState<
    AnimalSlug | "all" | "bharda" | "unassigned" | "no_image"
  >("all");

  // Delete confirmation dialog state
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "product"; id: string; label: string }
    | { kind: "gallery"; id: string; label: string }
    | null
  >(null);

  // Gallery upload state
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryPreview, setGalleryPreview] = useState("");
  const [galleryCaption, setGalleryCaption] = useState("");
  const [gallerySaving, setGallerySaving] = useState(false);

  // Contact form state
  const [contactBusinessName, setContactBusinessName] = useState(contact.businessName);
  const [contactMarathiName, setContactMarathiName] = useState(contact.marathiName);
  const [contactTagline, setContactTagline] = useState(contact.tagline);
  const [contactPhonesText, setContactPhonesText] = useState(contact.phones.join("\n"));
  const [contactWhatsapp, setContactWhatsapp] = useState(contact.whatsappNumber);
  const [contactAddress, setContactAddress] = useState(contact.address);
  const [contactMapsUrl, setContactMapsUrl] = useState(contact.googleMapsUrl);
  const [contactHours, setContactHours] = useState(contact.businessHours);
  const [contactSaving, setContactSaving] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const recomputeStats = (nextProducts: ProductRecord[], nextGallery: GalleryImageRecord[]) => {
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
    for (const p of nextProducts) {
      for (const s of p.animalSlugs) {
        byCategory[s] = (byCategory[s] ?? 0) + 1;
      }
      if (p.catalogueGroup === "bharda_pashu_khadya") bhardaCount++;
      if (p.isPublished) publishedProducts++;
      else unpublishedProducts++;
      if (p.isAvailable) availableProducts++;
      else unavailableProducts++;
    }
    setStats({
      totalProducts: nextProducts.length,
      publishedProducts,
      unpublishedProducts,
      availableProducts,
      unavailableProducts,
      galleryCount: nextGallery.length,
      byCategory,
      bhardaCount,
    });
  };

  async function uploadImageFile(file: File): Promise<string> {
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image must be 5 MB or less.");
    }
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Image upload failed.");
    }
    return data.image.url as string;
  }

  function resetProductForm() {
    setEditingProductId(null);
    setProdImageFile(null);
    setProdImagePreview("");
    setProdExistingImageUrl("");
    setProdName("");
    setProdNameMr("");
    setProdNameHi("");
    setProdDescEn("");
    setProdDescMr("");
    setProdDescHi("");
    setProdBenEn("");
    setProdBenMr("");
    setProdBenHi("");
    setProdPrecEn("");
    setProdStorageEn("");
    setProdNutritionNotes("");
    setProdSources([]);
    setProdVerification("verified");
    setProdAnimalSlugs([]);
    setProdGroup("bharda_pashu_khadya");
    setProdPublished(true);
    setProdAvailable(true);
  }

  function openNewProductForm() {
    resetProductForm();
    setShowProductForm(true);
    setActiveTab("products");
  }

  function openEditProductForm(p: ProductRecord) {
    setEditingProductId(p.id);
    setProdImageFile(null);
    setProdImagePreview(p.imageUrl || "");
    setProdExistingImageUrl(p.imageUrl || "");
    setProdName(p.name);
    setProdNameMr(p.nameMr || "");
    setProdNameHi(p.nameHi || "");
    setProdDescEn(p.description || "");
    setProdDescMr(p.descriptionMr || "");
    setProdDescHi(p.descriptionHi || "");
    setProdBenEn(p.benefitsEn || "");
    setProdBenMr(p.benefitsMr || "");
    setProdBenHi(p.benefitsHi || "");
    setProdPrecEn(p.precautionsEn || "");
    setProdStorageEn(p.storageEn || "");
    setProdNutritionNotes(p.nutritionNotes || "");
    setProdSources(p.sourceUrls || []);
    setProdVerification(p.verificationStatus || "verified");
    setProdAnimalSlugs([...p.animalSlugs]);
    setProdGroup(p.catalogueGroup || "general");
    setProdPublished(p.isPublished);
    setProdAvailable(p.isAvailable);
    setShowProductForm(true);
    setActiveTab("products");
  }

  function toggleAnimalCheckbox(slug: AnimalSlug) {
    setProdAnimalSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  function handleProdImagePick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("error", "Please select a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      showToast("error", "Image size must be 5 MB or less.");
      return;
    }
    setProdImageFile(file);
    setProdImagePreview(URL.createObjectURL(file));
  }

  function handleRemoveProductImage() {
    setProdImageFile(null);
    setProdImagePreview("");
    setProdExistingImageUrl("");
  }

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!prodName.trim()) {
      showToast("error", "Please enter a product name.");
      return;
    }

    // Image is COMPLETELY OPTIONAL — never block saving or publishing!
    setProdSaving(true);
    try {
      let imageUrl = prodExistingImageUrl;
      if (prodImageFile) {
        imageUrl = await uploadImageFile(prodImageFile);
      }

      const payload = {
        name: prodName.trim(),
        nameMr: prodNameMr.trim(),
        nameHi: prodNameHi.trim(),
        description: prodDescEn.trim(),
        descriptionMr: prodDescMr.trim(),
        descriptionHi: prodDescHi.trim(),
        benefitsEn: prodBenEn.trim(),
        benefitsMr: prodBenMr.trim(),
        benefitsHi: prodBenHi.trim(),
        precautionsEn: prodPrecEn.trim(),
        storageEn: prodStorageEn.trim(),
        nutritionNotes: prodNutritionNotes.trim(),
        sourceUrls: prodSources,
        verificationStatus: prodVerification,
        animalSlugs: prodAnimalSlugs,
        catalogueGroup: prodGroup,
        imageUrl: imageUrl || "",
        isPublished: prodPublished,
        isAvailable: prodAvailable,
      };

      const url = editingProductId
        ? `/api/admin/products/${editingProductId}`
        : "/api/admin/products";
      const method = editingProductId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not save product.");
      }

      const saved = data.product as ProductRecord;
      const nextProducts = editingProductId
        ? products.map((p) => (p.id === saved.id ? saved : p))
        : [saved, ...products];
      setProducts(nextProducts);
      recomputeStats(nextProducts, gallery);
      setShowProductForm(false);
      resetProductForm();
      showToast(
        "success",
        editingProductId ? "Product updated." : "Product added successfully.",
      );
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setProdSaving(false);
    }
  }

  async function handleToggleProductFlag(
    product: ProductRecord,
    field: "isPublished" | "isAvailable",
  ) {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !product[field] }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Update failed.");
      const updated = data.product as ProductRecord;
      const next = products.map((p) => (p.id === updated.id ? updated : p));
      setProducts(next);
      recomputeStats(next, gallery);
      showToast("success", "Product status updated.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === "product") {
        const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
          method: "DELETE",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Delete failed.");
        const next = products.filter((p) => p.id !== deleteTarget.id);
        setProducts(next);
        recomputeStats(next, gallery);
        showToast("success", "Product deleted.");
      } else {
        const res = await fetch(
          `/api/admin/gallery?id=${encodeURIComponent(deleteTarget.id)}`,
          { method: "DELETE" },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Delete failed.");
        const next = gallery.filter((g) => g.id !== deleteTarget.id);
        setGallery(next);
        recomputeStats(products, next);
        showToast("success", "Gallery photograph removed.");
      }
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleteTarget(null);
    }
  }

  async function handleAddGallery(e: FormEvent) {
    e.preventDefault();
    if (!galleryFile) {
      showToast("error", "Please select a photograph to upload.");
      return;
    }
    setGallerySaving(true);
    try {
      const imageUrl = await uploadImageFile(galleryFile);
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          caption: galleryCaption.trim(),
          isPublished: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to save photograph.");
      const next = [data.image as GalleryImageRecord, ...gallery];
      setGallery(next);
      recomputeStats(products, next);
      setGalleryFile(null);
      setGalleryPreview("");
      setGalleryCaption("");
      showToast("success", "Shop photograph added to gallery.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setGallerySaving(false);
    }
  }

  async function handleCategoryImageUpload(slug: AnimalSlug, file: File) {
    try {
      const heroImageUrl = await uploadImageFile(file);
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, heroImageUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update image.");
      setCategories(
        categories.map((c) =>
          c.slug === slug ? (data.category as AnimalCategoryRecord) : c,
        ),
      );
      showToast("success", `${ANIMAL_MAP[slug].name} hero image updated.`);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Upload failed.");
    }
  }

  async function handleCategorySaveText(cat: AnimalCategoryRecord) {
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: cat.slug,
          name: cat.name,
          marathiName: cat.marathiName,
          shortDescription: cat.shortDescription,
          heroImageUrl: cat.heroImageUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Update failed.");
      setCategories(
        categories.map((c) =>
          c.slug === cat.slug ? (data.category as AnimalCategoryRecord) : c,
        ),
      );
      showToast("success", `${cat.name} category saved.`);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function handleSiteMediaUpload(
    field: "heroImageUrl" | "aboutImageUrl",
    file: File,
  ) {
    try {
      const url = await uploadImageFile(file);
      const next = { ...siteMedia, [field]: url };
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "siteMedia", data: next }),
      });
      if (!res.ok) throw new Error("Failed to save website image.");
      setSiteMedia(next);
      showToast("success", "Website image updated.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Upload failed.");
    }
  }

  async function handleSaveContact(e: FormEvent) {
    e.preventDefault();
    const phones = contactPhonesText
      .split(/[\n,]+/)
      .map((s) => s.replace(/\D/g, ""))
      .filter(Boolean);
    setContactSaving(true);
    try {
      const payload: ContactSettings = {
        businessName: contactBusinessName.trim(),
        marathiName: contactMarathiName.trim(),
        tagline: contactTagline.trim(),
        phones,
        whatsappNumber: contactWhatsapp.replace(/\D/g, ""),
        address: contactAddress.trim(),
        googleMapsUrl: contactMapsUrl.trim(),
        businessHours: contactHours.trim(),
      };
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "contact", data: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save contact info.");
      setContact(data.contact as ContactSettings);
      showToast("success", "Contact details saved.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setContactSaving(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("error", "New password and confirmation do not match.");
      return;
    }
    setPwSaving(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Password update failed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("success", data.message || "Password updated.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Update failed.");
    } finally {
      setPwSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.refresh();
  }

  const filteredProducts = products.filter((p) => {
    if (filterCategory === "all") return true;
    if (filterCategory === "bharda")
      return p.catalogueGroup === "bharda_pashu_khadya";
    if (filterCategory === "unassigned") return p.animalSlugs.length === 0;
    if (filterCategory === "no_image") return !p.imageUrl;
    return p.animalSlugs.includes(filterCategory);
  });

  return (
    <div className="min-h-screen bg-ivory-100 text-ink lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-forest-950 text-ivory-100 lg:flex">
        <div className="border-b border-ivory-100/10 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-crimson-600 font-bold text-ivory-50">
              ल
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-ivory-50">
                Admin Console
              </p>
              <p className="truncate text-xs text-meadow-200">
                Signed in as {adminUsername}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Admin navigation">
          {navTabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-meadow-600 text-ivory-50"
                    : "text-ivory-200/85 hover:bg-ivory-100/10 hover:text-ivory-50"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-ivory-100/10 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm text-ivory-200 hover:bg-ivory-100/10"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.viewPublic}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm text-crimson-100 hover:bg-crimson-700/40"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ivory-300 bg-ivory-50/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((s) => !s)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ivory-200 text-forest-950 lg:hidden"
              aria-label="Toggle admin menu"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-forest-950 sm:text-2xl">
                {navTabs.find((x) => x.id === activeTab)?.label}
              </h1>
              <p className="hidden text-xs text-muted sm:block">
                {contact.businessName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-2 text-xs font-semibold text-ivory-50 hover:bg-meadow-600 sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.admin.addProduct}</span>
            </button>
          </div>
        </header>

        {mobileNavOpen && (
          <nav className="border-b border-ivory-300 bg-forest-950 p-3 text-ivory-100 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {navTabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${
                    activeTab === id ? "bg-meadow-600 text-ivory-50" : "bg-ivory-50/10"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2 border-t border-ivory-100/15 pt-2">
              <Link
                href="/"
                target="_blank"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ivory-50/10 px-3 py-2 text-xs font-semibold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t.admin.viewPublic}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-crimson-700/70 px-3 py-2 text-xs font-semibold"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.admin.signOut}</span>
              </button>
            </div>
          </nav>
        )}

        {toast && (
          <div className="fixed right-4 bottom-4 z-50 max-w-sm">
            <div
              role="status"
              className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl ${
                toast.type === "success"
                  ? "bg-forest-900 text-ivory-50"
                  : "bg-crimson-600 text-ivory-50"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-meadow-300" />
              ) : (
                <X className="h-4 w-4 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* ================= OVERVIEW TAB ================= */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
                {[
                  { label: "Total", value: stats.totalProducts, tone: "bg-forest-900 text-ivory-50" },
                  { label: "Bharda Group", value: stats.bhardaCount, tone: "bg-ivory-50 text-crimson-700" },
                  { label: "Published", value: stats.publishedProducts, tone: "bg-ivory-50 text-forest-950" },
                  { label: "Draft", value: stats.unpublishedProducts, tone: "bg-ivory-50 text-forest-950" },
                  { label: "Available", value: stats.availableProducts, tone: "bg-ivory-50 text-meadow-600" },
                  { label: "Unavailable", value: stats.unavailableProducts, tone: "bg-ivory-50 text-crimson-600" },
                ].map((card) => (
                  <div
                    key={card.label}
                    className={`rounded-3xl border border-ivory-300 p-5 shadow-sm ${card.tone}`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
                      {card.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-forest-950">
                  {t.admin.animalCategories}
                </h2>
                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {ORDERED_ANIMAL_SLUGS.map((slug) => (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => {
                        setFilterCategory(slug);
                        setActiveTab("products");
                      }}
                      className="rounded-2xl border border-ivory-200 bg-ivory-100/70 p-4 text-left transition-colors hover:border-meadow-500 hover:bg-meadow-100/50"
                    >
                      <p className="text-xs font-semibold text-forest-950">
                        {ANIMAL_NAMES_I18N[slug][lang]}
                      </p>
                      <p className="font-marathi text-[11px] text-earth-700">
                        {ANIMAL_NAMES_I18N[slug].mr}
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold text-forest-900">
                        {stats.byCategory[slug] ?? 0}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= PRODUCTS TAB ================= */}
          {activeTab === "products" && (
            <div className="space-y-6">
              {showProductForm && (
                <div className="rounded-3xl border border-forest-800/20 bg-ivory-50 p-5 shadow-md sm:p-7">
                  <div className="flex items-center justify-between gap-4 border-b border-ivory-200 pb-4">
                    <h2 className="font-display text-xl font-bold text-forest-950">
                      {editingProductId ? t.admin.editProduct : t.admin.addProduct}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProductForm(false);
                        resetProductForm();
                      }}
                      className="rounded-full p-2 text-muted hover:bg-ivory-200"
                      aria-label="Close form"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveProduct} className="mt-6 space-y-6">
                    <div className="grid gap-6 md:grid-cols-12">
                      {/* 1. OPTIONAL PRODUCT IMAGE */}
                      <div className="md:col-span-4">
                        <label className="block text-sm font-semibold text-forest-950">
                          1. {t.admin.uploadImageOptional}
                        </label>
                        <p className="mt-0.5 text-xs text-muted">
                          {t.admin.optionalNote}
                        </p>
                        <div className="mt-2 overflow-hidden rounded-2xl border-2 border-dashed border-ivory-300 bg-forest-900">
                          {prodImagePreview ? (
                            <div className="relative aspect-[4/3] w-full">
                              <img
                                src={prodImagePreview}
                                alt="Preview"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="aspect-[4/3] w-full">
                              <ProductImagePlaceholder
                                productName={prodName || "Product"}
                              />
                            </div>
                          )}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest-900 px-3.5 py-2 text-xs font-semibold text-ivory-50 hover:bg-meadow-600">
                            <Upload className="h-3.5 w-3.5" />
                            <span>
                              {prodImagePreview
                                ? t.admin.replaceImage
                                : t.admin.uploadImageOptional}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleProdImagePick}
                              className="sr-only"
                            />
                          </label>
                          {prodImagePreview && (
                            <button
                              type="button"
                              onClick={handleRemoveProductImage}
                              className="inline-flex items-center gap-1.5 rounded-full border border-crimson-500/40 bg-crimson-100 px-3.5 py-2 text-xs font-semibold text-crimson-700 hover:bg-crimson-600 hover:text-ivory-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>{t.admin.removeImage}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 2. Names, Group, Multi-Animal Checkboxes */}
                      <div className="space-y-4 md:col-span-8">
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-xs font-semibold text-forest-950">
                              2. {t.admin.productName} (EN) *
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={120}
                              value={prodName}
                              onChange={(e) => setProdName(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-forest-950">
                              Name (मराठी)
                            </label>
                            <input
                              type="text"
                              maxLength={120}
                              value={prodNameMr}
                              onChange={(e) => setProdNameMr(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-forest-950">
                              Name (हिन्दी)
                            </label>
                            <input
                              type="text"
                              maxLength={120}
                              value={prodNameHi}
                              onChange={(e) => setProdNameHi(e.target.value)}
                              className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-sm"
                            />
                          </div>
                        </div>

                        {/* Catalogue Group & Verification */}
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-forest-950">
                              {t.admin.catalogueGroup}
                            </label>
                            <select
                              value={prodGroup}
                              onChange={(e) =>
                                setProdGroup(e.target.value as CatalogueGroup)
                              }
                              className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                            >
                              <option value="bharda_pashu_khadya">
                                {t.admin.groupBharda}
                              </option>
                              <option value="general">
                                {t.admin.groupGeneral}
                              </option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-forest-950">
                              {t.admin.verificationStatus}
                            </label>
                            <select
                              value={prodVerification}
                              onChange={(e) =>
                                setProdVerification(
                                  e.target.value as VerificationStatus,
                                )
                              }
                              className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm"
                            >
                              <option value="verified">Verified</option>
                              <option value="pending_verification">
                                Pending Admin Verification
                              </option>
                            </select>
                          </div>
                        </div>

                        {/* MULTI-SELECT ANIMAL CHECKBOXES */}
                        <div>
                          <label className="block text-xs font-semibold text-forest-950">
                            {t.admin.animalCategories}
                          </label>
                          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {ORDERED_ANIMAL_SLUGS.map((slug) => {
                              const checked = prodAnimalSlugs.includes(slug);
                              const names = ANIMAL_NAMES_I18N[slug];
                              return (
                                <label
                                  key={slug}
                                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                                    checked
                                      ? "border-forest-900 bg-meadow-100 text-forest-950"
                                      : "border-ivory-300 bg-white text-muted hover:border-meadow-500"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleAnimalCheckbox(slug)}
                                    className="h-4 w-4 accent-forest-900"
                                  />
                                  <span className="truncate">
                                    {names.en} – {names.mr} – {names.hi}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        {/* Publish / Available Toggles */}
                        <div className="flex flex-wrap gap-5 pt-1">
                          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-forest-950">
                            <input
                              type="checkbox"
                              checked={prodPublished}
                              onChange={(e) => setProdPublished(e.target.checked)}
                              className="h-4 w-4 accent-forest-900"
                            />
                            <span>{t.admin.publishedLabel}</span>
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-forest-950">
                            <input
                              type="checkbox"
                              checked={prodAvailable}
                              onChange={(e) => setProdAvailable(e.target.checked)}
                              className="h-4 w-4 accent-meadow-600"
                            />
                            <span>{t.admin.availableLabel}</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Multilingual Descriptions */}
                    <div className="grid gap-4 border-t border-ivory-200 pt-5 md:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          {t.admin.descEn}
                        </label>
                        <textarea
                          rows={3}
                          value={prodDescEn}
                          onChange={(e) => setProdDescEn(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          {t.admin.descMr}
                        </label>
                        <textarea
                          rows={3}
                          value={prodDescMr}
                          onChange={(e) => setProdDescMr(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          {t.admin.descHi}
                        </label>
                        <textarea
                          rows={3}
                          value={prodDescHi}
                          onChange={(e) => setProdDescHi(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-xs"
                        />
                      </div>
                    </div>

                    {/* Multilingual Benefits */}
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          {t.admin.benefitsEn}
                        </label>
                        <textarea
                          rows={3}
                          value={prodBenEn}
                          onChange={(e) => setProdBenEn(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          {t.admin.benefitsMr}
                        </label>
                        <textarea
                          rows={3}
                          value={prodBenMr}
                          onChange={(e) => setProdBenMr(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          {t.admin.benefitsHi}
                        </label>
                        <textarea
                          rows={3}
                          value={prodBenHi}
                          onChange={(e) => setProdBenHi(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-xs"
                        />
                      </div>
                    </div>

                    {/* Nutrition / Precautions / Storage / Admin-only Reference Sources */}
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          Nutrition Characteristics (EN)
                        </label>
                        <textarea
                          rows={2}
                          value={prodNutritionNotes}
                          onChange={(e) => setProdNutritionNotes(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          Feeding Precautions (EN)
                        </label>
                        <textarea
                          rows={2}
                          value={prodPrecEn}
                          onChange={(e) => setProdPrecEn(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-forest-950">
                          Storage Information (EN)
                        </label>
                        <textarea
                          rows={2}
                          value={prodStorageEn}
                          onChange={(e) => setProdStorageEn(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    {prodSources.length > 0 && (
                      <div className="rounded-2xl border border-ivory-300 bg-ivory-100/70 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-forest-900">
                          {t.admin.sourceLinks}
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {prodSources.map((src) => (
                            <li key={src.url}>
                              <a
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-forest-900 underline underline-offset-2 hover:text-crimson-600"
                              >
                                <span>{src.label}</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3 border-t border-ivory-200 pt-4">
                      <button
                        type="submit"
                        disabled={prodSaving}
                        className="rounded-full bg-forest-900 px-6 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600 disabled:opacity-60"
                      >
                        {prodSaving
                          ? "Saving…"
                          : editingProductId
                            ? t.admin.updateProduct
                            : t.admin.saveProduct}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowProductForm(false);
                          resetProductForm();
                        }}
                        className="rounded-full border border-ivory-300 px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-ivory-200"
                      >
                        {t.admin.cancel}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Filter chips */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "all", label: `All (${products.length})` },
                  { id: "bharda", label: `Bharda & Pashu Khadya (${stats.bhardaCount})` },
                  { id: "no_image", label: `Photo Pending (${products.filter((p) => !p.imageUrl).length})` },
                  { id: "unassigned", label: `Unassigned (${products.filter((p) => p.animalSlugs.length === 0).length})` },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() =>
                      setFilterCategory(chip.id as typeof filterCategory)
                    }
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      filterCategory === chip.id
                        ? "bg-forest-900 text-ivory-50"
                        : "border border-ivory-300 bg-ivory-50 text-forest-900"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
                {ORDERED_ANIMAL_SLUGS.map((slug) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setFilterCategory(slug)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      filterCategory === slug
                        ? "bg-forest-900 text-ivory-50"
                        : "border border-ivory-300 bg-ivory-50 text-forest-900"
                    }`}
                  >
                    {ANIMAL_NAMES_I18N[slug][lang]} ({stats.byCategory[slug] ?? 0})
                  </button>
                ))}
              </div>

              {/* Product List */}
              {filteredProducts.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-ivory-300 bg-ivory-50 px-6 py-16 text-center">
                  <Package className="mx-auto h-10 w-10 text-muted" />
                  <h3 className="mt-3 font-display text-xl font-bold text-forest-950">
                    {t.catalogue.emptyTitle}
                  </h3>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col gap-4 rounded-3xl border border-ivory-300 bg-ivory-50 p-4 shadow-sm sm:flex-row"
                    >
                      <div className="h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-forest-900 sm:w-32">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ProductImagePlaceholder productName={p.name} />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {p.catalogueGroup === "bharda_pashu_khadya" && (
                              <span className="rounded-full bg-crimson-100 px-2 py-0.5 text-[10px] font-bold text-crimson-700">
                                Bharda Group
                              </span>
                            )}
                            {p.animalSlugs.length > 0 ? (
                              p.animalSlugs.map((slug) => (
                                <span
                                  key={slug}
                                  className="rounded-full bg-meadow-100 px-2 py-0.5 text-[10px] font-bold text-forest-900"
                                >
                                  {ANIMAL_NAMES_I18N[slug][lang]}
                                </span>
                              ))
                            ) : (
                              <span className="rounded-full border border-dashed border-earth-300 px-2 py-0.5 text-[10px] text-earth-700">
                                Unassigned
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                p.isPublished
                                  ? "bg-forest-900 text-ivory-50"
                                  : "bg-ivory-200 text-muted"
                              }`}
                            >
                              {p.isPublished ? "Published" : "Draft"}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                p.isAvailable
                                  ? "bg-meadow-100 text-meadow-600"
                                  : "bg-crimson-100 text-crimson-700"
                              }`}
                            >
                              {p.isAvailable ? t.catalogue.available : t.catalogue.unavailable}
                            </span>
                          </div>
                          <h3 className="mt-2 truncate font-display text-lg font-bold text-forest-950">
                            {p.name}
                          </h3>
                          {p.description && (
                            <p className="mt-1 line-clamp-2 text-xs text-muted">
                              {p.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-ivory-200 pt-3">
                          <button
                            type="button"
                            onClick={() => openEditProductForm(p)}
                            className="inline-flex items-center gap-1 rounded-full bg-ivory-200 px-3 py-1.5 text-xs font-semibold text-forest-950 hover:bg-ivory-300"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>{t.admin.edit}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleProductFlag(p, "isPublished")}
                            className="inline-flex items-center gap-1 rounded-full border border-ivory-300 px-2.5 py-1.5 text-xs font-semibold text-forest-900 hover:bg-ivory-100"
                          >
                            {p.isPublished ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>{t.admin.unpublish}</span>
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>{t.admin.publish}</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleProductFlag(p, "isAvailable")}
                            className="inline-flex items-center gap-1 rounded-full border border-ivory-300 px-2.5 py-1.5 text-xs font-semibold text-forest-900 hover:bg-ivory-100"
                          >
                            <span>
                              {p.isAvailable
                                ? t.admin.markUnavailable
                                : t.admin.markAvailable}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: "product",
                                id: p.id,
                                label: p.name,
                              })
                            }
                            className="ml-auto inline-flex items-center gap-1 rounded-full bg-crimson-100 px-2.5 py-1.5 text-xs font-semibold text-crimson-700 hover:bg-crimson-600 hover:text-ivory-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= CATEGORIES TAB ================= */}
          {activeTab === "categories" && (
            <div className="grid gap-5 md:grid-cols-2">
              {categories.map((cat) => {
                const defaultImg = ANIMAL_MAP[cat.slug]?.heroImage;
                return (
                  <div
                    key={cat.slug}
                    className="overflow-hidden rounded-3xl border border-ivory-300 bg-ivory-50 shadow-sm"
                  >
                    <div className="relative h-44 bg-forest-900">
                      <img
                        src={cat.heroImageUrl || defaultImg}
                        alt={cat.name}
                        className="h-full w-full object-cover"
                      />
                      <label className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest-950/85 px-3.5 py-2 text-xs font-semibold text-ivory-50">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Banner</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleCategoryImageUpload(cat.slug, file);
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="space-y-3 p-5">
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) =>
                            setCategories(
                              categories.map((c) =>
                                c.slug === cat.slug
                                  ? { ...c, name: e.target.value }
                                  : c,
                              ),
                            )
                          }
                          className="rounded-xl border border-ivory-300 bg-white px-3 py-2 text-sm font-semibold"
                        />
                        <input
                          type="text"
                          value={cat.marathiName}
                          onChange={(e) =>
                            setCategories(
                              categories.map((c) =>
                                c.slug === cat.slug
                                  ? { ...c, marathiName: e.target.value }
                                  : c,
                              ),
                            )
                          }
                          className="rounded-xl border border-ivory-300 bg-white px-3 py-2 font-marathi text-sm"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={cat.shortDescription}
                        onChange={(e) =>
                          setCategories(
                            categories.map((c) =>
                              c.slug === cat.slug
                                ? { ...c, shortDescription: e.target.value }
                                : c,
                            ),
                          )
                        }
                        className="w-full rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleCategorySaveText(cat)}
                        className="rounded-full bg-forest-900 px-4 py-2 text-xs font-semibold text-ivory-50 hover:bg-meadow-600"
                      >
                        Save Category
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================= GALLERY TAB ================= */}
          {activeTab === "gallery" && (
            <div className="space-y-8">
              <div className="rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-forest-950">
                  Website Background Visuals
                </h2>
                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-semibold text-forest-950">
                      Homepage Countryside Backdrop
                    </p>
                    <div className="relative mt-2 aspect-[16/9] overflow-hidden rounded-2xl bg-forest-900">
                      <img
                        src={siteMedia.heroImageUrl || "/images/countryside-hero.jpg"}
                        alt="Homepage backdrop"
                        className="h-full w-full object-cover"
                      />
                      <label className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest-950/85 px-3.5 py-2 text-xs font-semibold text-ivory-50">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Replace</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleSiteMediaUpload("heroImageUrl", f);
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest-950">
                      About Section Photograph
                    </p>
                    <div className="relative mt-2 aspect-[16/9] overflow-hidden rounded-2xl bg-forest-900">
                      <img
                        src={siteMedia.aboutImageUrl || "/images/countryside-about.jpg"}
                        alt="About section backdrop"
                        className="h-full w-full object-cover"
                      />
                      <label className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest-950/85 px-3.5 py-2 text-xs font-semibold text-ivory-50">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Replace</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleSiteMediaUpload("aboutImageUrl", f);
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAddGallery}
                className="rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm"
              >
                <h2 className="font-display text-lg font-bold text-forest-950">
                  Add Real Shop Photograph to Gallery
                </h2>
                <div className="mt-4 grid gap-5 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <label className="flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-ivory-300 bg-ivory-100 text-center">
                      {galleryPreview ? (
                        <img
                          src={galleryPreview}
                          alt="Gallery preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="p-4">
                          <ImagePlus className="mx-auto h-7 w-7 text-forest-800" />
                          <span className="mt-2 block text-xs font-semibold text-forest-950">
                            Select shop photo (JPEG/PNG/WebP)
                          </span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setGalleryFile(f);
                          setGalleryPreview(URL.createObjectURL(f));
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="flex flex-col justify-center space-y-4 md:col-span-7">
                    <input
                      type="text"
                      maxLength={240}
                      value={galleryCaption}
                      onChange={(e) => setGalleryCaption(e.target.value)}
                      placeholder="Caption (optional)"
                      className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={gallerySaving}
                      className="w-fit rounded-full bg-forest-900 px-6 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600 disabled:opacity-60"
                    >
                      {gallerySaving ? "Uploading…" : "Upload to Gallery"}
                    </button>
                  </div>
                </div>
              </form>

              {gallery.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-ivory-300 bg-ivory-50 px-6 py-14 text-center">
                  <Images className="mx-auto h-9 w-9 text-muted" />
                  <p className="mt-3 font-display text-lg font-bold text-forest-950">
                    {t.gallery.emptyTitle}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-3xl border border-ivory-300 bg-ivory-50 shadow-sm"
                    >
                      <img
                        src={img.imageUrl}
                        alt={img.caption || "Shop photograph"}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-3 p-4">
                        <p className="truncate text-xs font-medium text-forest-950">
                          {img.caption || "Untitled photo"}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "gallery",
                              id: img.id,
                              label: img.caption || "this photograph",
                            })
                          }
                          className="rounded-full bg-crimson-100 p-2 text-crimson-700 hover:bg-crimson-600 hover:text-ivory-50"
                          aria-label="Delete photograph"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= CONTACT TAB ================= */}
          {activeTab === "contact" && (
            <form
              onSubmit={handleSaveContact}
              className="space-y-5 rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-forest-950">
                    Business Name (English)
                  </label>
                  <input
                    type="text"
                    required
                    value={contactBusinessName}
                    onChange={(e) => setContactBusinessName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-forest-950">
                    Business Name (Marathi)
                  </label>
                  <input
                    type="text"
                    required
                    value={contactMarathiName}
                    onChange={(e) => setContactMarathiName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 font-marathi text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-forest-950">
                  Business Description / Tagline (Marathi)
                </label>
                <input
                  type="text"
                  required
                  value={contactTagline}
                  onChange={(e) => setContactTagline(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 font-marathi text-sm"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-forest-950">
                    Contact Phone Numbers (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={contactPhonesText}
                    onChange={(e) => setContactPhonesText(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 font-mono text-sm"
                  />
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-forest-950">
                      Automatic WhatsApp Enquiry Number
                    </label>
                    <input
                      type="text"
                      value={contactWhatsapp}
                      onChange={(e) => setContactWhatsapp(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-forest-950">
                      Business Hours
                    </label>
                    <input
                      type="text"
                      value={contactHours}
                      onChange={(e) => setContactHours(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-forest-950">
                  Business Address
                </label>
                <textarea
                  rows={2}
                  value={contactAddress}
                  onChange={(e) => setContactAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-forest-950">
                  Google Maps Link (https://...)
                </label>
                <input
                  type="url"
                  value={contactMapsUrl}
                  onChange={(e) => setContactMapsUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={contactSaving}
                className="rounded-full bg-forest-900 px-6 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600 disabled:opacity-60"
              >
                {contactSaving ? "Saving…" : "Save Contact Information"}
              </button>
            </form>
          )}

          {/* ================= SECURITY TAB ================= */}
          {activeTab === "security" && (
            <form
              onSubmit={handleChangePassword}
              className="max-w-lg space-y-4 rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-sm sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-forest-950">
                Change Administrator Password
              </h2>
              <input
                type="password"
                required
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="New password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={pwSaving}
                className="rounded-full bg-forest-900 px-6 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-meadow-600 disabled:opacity-60"
              >
                {pwSaving ? "Updating…" : "Update Password"}
              </button>
            </form>
          )}
        </main>
      </div>

      {/* Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl bg-ivory-50 p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-forest-950">
              Confirm Deletion
            </h3>
            <p className="mt-2 text-sm text-muted">
              Are you sure you want to permanently delete{" "}
              <strong className="text-forest-950">{deleteTarget.label}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-ivory-300 px-5 py-2 text-sm font-semibold text-forest-900 hover:bg-ivory-200"
              >
                {t.admin.cancel}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-full bg-crimson-600 px-5 py-2 text-sm font-semibold text-ivory-50 hover:bg-crimson-700"
              >
                {t.admin.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
