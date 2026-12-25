import { z } from "zod";
import { ANIMAL_SLUGS } from "./constants";

export const animalSlugSchema = z.enum(ANIMAL_SLUGS);
export const catalogueGroupSchema = z.enum(["general", "bharda_pashu_khadya"]);
export const verificationStatusSchema = z.enum([
  "verified",
  "pending_verification",
]);

export const sourceLinkSchema = z.object({
  label: z.string().trim().min(1).max(120),
  url: z.string().trim().url().refine((u) => u.startsWith("https://") || u.startsWith("http://")),
});

const optionalImageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/api/media/") ||
      val.startsWith("/images/") ||
      val.startsWith("https://"),
    "Invalid image URL.",
  )
  .default("");

export const productCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(120, "Product name cannot exceed 120 characters."),
  nameMr: z.string().trim().max(120).default(""),
  nameHi: z.string().trim().max(120).default(""),
  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters.")
    .default(""),
  descriptionMr: z.string().trim().max(2000).default(""),
  descriptionHi: z.string().trim().max(2000).default(""),
  benefitsEn: z.string().trim().max(2000).default(""),
  benefitsMr: z.string().trim().max(2000).default(""),
  benefitsHi: z.string().trim().max(2000).default(""),
  precautionsEn: z.string().trim().max(1500).default(""),
  precautionsMr: z.string().trim().max(1500).default(""),
  precautionsHi: z.string().trim().max(1500).default(""),
  storageEn: z.string().trim().max(1000).default(""),
  storageMr: z.string().trim().max(1000).default(""),
  storageHi: z.string().trim().max(1000).default(""),
  nutritionNotes: z.string().trim().max(1500).default(""),
  sourceUrls: z.array(sourceLinkSchema).max(10).default([]),
  verificationStatus: verificationStatusSchema.default("verified"),
  /** Backwards-compatible single slug OR multi-select animalSlugs array */
  animalSlug: animalSlugSchema.optional(),
  animalSlugs: z.array(animalSlugSchema).optional(),
  catalogueGroup: catalogueGroupSchema.default("general"),
  /** Completely OPTIONAL — products can be saved & published with no image */
  imageUrl: optionalImageUrlSchema,
  isPublished: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
});

export const productUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    nameMr: z.string().trim().max(120).optional(),
    nameHi: z.string().trim().max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    descriptionMr: z.string().trim().max(2000).optional(),
    descriptionHi: z.string().trim().max(2000).optional(),
    benefitsEn: z.string().trim().max(2000).optional(),
    benefitsMr: z.string().trim().max(2000).optional(),
    benefitsHi: z.string().trim().max(2000).optional(),
    precautionsEn: z.string().trim().max(1500).optional(),
    precautionsMr: z.string().trim().max(1500).optional(),
    precautionsHi: z.string().trim().max(1500).optional(),
    storageEn: z.string().trim().max(1000).optional(),
    storageMr: z.string().trim().max(1000).optional(),
    storageHi: z.string().trim().max(1000).optional(),
    nutritionNotes: z.string().trim().max(1500).optional(),
    sourceUrls: z.array(sourceLinkSchema).max(10).optional(),
    verificationStatus: verificationStatusSchema.optional(),
    animalSlug: animalSlugSchema.nullable().optional(),
    animalSlugs: z.array(animalSlugSchema).optional(),
    catalogueGroup: catalogueGroupSchema.optional(),
    imageUrl: z
      .string()
      .trim()
      .refine(
        (val) =>
          val === "" ||
          val.startsWith("/api/media/") ||
          val.startsWith("/images/") ||
          val.startsWith("https://"),
        "Invalid image URL.",
      )
      .optional(),
    isPublished: z.boolean().optional(),
    isAvailable: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for update.",
  );

export const categoryUpdateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  marathiName: z.string().trim().min(1).max(60).optional(),
  shortDescription: z.string().trim().max(400).optional(),
  heroImageUrl: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/api/media/") ||
        val.startsWith("/images/") ||
        val.startsWith("https://"),
      "Invalid image URL.",
    )
    .nullable()
    .optional(),
});

export const contactSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  marathiName: z.string().trim().min(1).max(120),
  tagline: z.string().trim().min(2).max(240),
  phones: z
    .array(
      z
        .string()
        .trim()
        .regex(/^[0-9]{10,12}$/, "Each phone number must be 10 to 12 digits."),
    )
    .min(1, "At least one phone number is required.")
    .max(5),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{10,12}$/, "WhatsApp number must be 10 to 12 digits."),
  address: z.string().trim().max(500).default(""),
  googleMapsUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => val === "" || val.startsWith("https://"),
      "Google Maps URL must start with https://",
    )
    .default(""),
  businessHours: z.string().trim().max(240).default(""),
});

export const siteMediaSchema = z.object({
  heroImageUrl: optionalImageUrlSchema,
  aboutImageUrl: optionalImageUrlSchema,
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required.").max(80),
  password: z.string().min(1, "Password is required.").max(200),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required.").max(200),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(200, "New password is too long."),
});

export const galleryCreateSchema = z.object({
  imageUrl: z
    .string()
    .trim()
    .min(1, "Image is required.")
    .refine(
      (val) => val.startsWith("/api/media/") || val.startsWith("https://"),
      "Invalid image URL.",
    ),
  caption: z.string().trim().max(240).default(""),
  isPublished: z.boolean().default(true),
});
