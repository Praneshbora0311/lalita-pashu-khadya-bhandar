import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "./constants";

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");

function isSupabaseStorageEnabled(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function ensureLocalUploadDir(): void {
  if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
    fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
  }
}

/** Verify image magic bytes so renamed non-image files are rejected. */
export function sniffImageMime(buffer: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export interface StoredImageResult {
  url: string;
  filename: string;
  mimeType: string;
  size: number;
}

export async function saveUploadedImage(file: File): Promise<StoredImageResult> {
  if (!file || file.size === 0) {
    throw new Error("Please select an image file.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image size must be 5 MB or less.");
  }
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    throw new Error("Only JPEG, PNG, and WebP images are allowed.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = sniffImageMime(buffer);
  if (!detectedMime) {
    throw new Error("The uploaded file is not a valid JPEG, PNG, or WebP image.");
  }

  const ext = MIME_TO_EXT[detectedMime];
  const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

  if (isSupabaseStorageEnabled()) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "lalita-media";
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(bucket)
      .upload(filename, buffer, {
        contentType: detectedMime,
        cacheControl: "31536000",
        upsert: false,
      });
    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
    return {
      url: data.publicUrl,
      filename,
      mimeType: detectedMime,
      size: buffer.length,
    };
  }

  // Self-contained validated local disk storage (.data/uploads)
  ensureLocalUploadDir();
  const targetPath = path.join(LOCAL_UPLOAD_DIR, filename);
  fs.writeFileSync(targetPath, buffer);

  return {
    url: `/api/media/${filename}`,
    filename,
    mimeType: detectedMime,
    size: buffer.length,
  };
}

export function readLocalMediaFile(filename: string): { buffer: Buffer; mimeType: string } | null {
  // Strictly allow safe generated filenames only (no path traversal!)
  if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(filename)) {
    return null;
  }
  const safeBase = path.basename(filename);
  const fullPath = path.resolve(LOCAL_UPLOAD_DIR, safeBase);
  if (!fullPath.startsWith(path.resolve(LOCAL_UPLOAD_DIR))) {
    return null;
  }
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const buffer = fs.readFileSync(fullPath);
  const ext = path.extname(safeBase).toLowerCase();
  const mimeType =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  return { buffer, mimeType };
}

export async function deleteStoredImageIfManaged(imageUrl: string): Promise<void> {
  if (!imageUrl) return;

  if (imageUrl.startsWith("/api/media/")) {
    const filename = path.basename(imageUrl.replace("/api/media/", ""));
    if (/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(filename)) {
      const fullPath = path.resolve(LOCAL_UPLOAD_DIR, filename);
      if (fullPath.startsWith(path.resolve(LOCAL_UPLOAD_DIR)) && fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // Non-fatal cleanup error
        }
      }
    }
    return;
  }

  if (isSupabaseStorageEnabled() && imageUrl.includes("/storage/v1/object/public/")) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "lalita-media";
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = imageUrl.indexOf(marker);
    if (idx !== -1) {
      const filename = imageUrl.slice(idx + marker.length);
      if (filename && !filename.includes("..")) {
        const supabase = getSupabaseAdmin();
        await supabase.storage.from(bucket).remove([filename]);
      }
    }
  }
}
