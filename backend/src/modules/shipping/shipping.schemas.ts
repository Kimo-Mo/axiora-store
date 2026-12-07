import { z } from "zod";

export const governorateParamSchema = z.object({
  governorate: z.string().trim().min(2).max(60),
});

export const zoneIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const createShippingZoneSchema = z.object({
  governorate: z
    .string()
    .trim()
    .min(2, "Governorate must be at least 2 characters")
    .max(60, "Governorate must be at most 60 characters"),
  zone: z
    .string()
    .trim()
    .min(2, "Zone label must be at least 2 characters")
    .max(60, "Zone label must be at most 60 characters")
    .optional()
    .nullable(),
  deliveryFee: z
    .number()
    .finite()
    .positive("Delivery fee must be greater than 0, up to 2 decimals"),
  estimatedDays: z
    .number()
    .int("Estimated days must be a whole number")
    .min(1, "Estimated days must be at least 1 day"),
  isActive: z.boolean().optional(),
});

export const updateShippingZoneSchema = z.object({
  governorate: z
    .string()
    .trim()
    .min(2, "Governorate must be at least 2 characters")
    .max(60, "Governorate must be at most 60 characters")
    .optional(),
  zone: z
    .string()
    .trim()
    .min(2, "Zone label must be at least 2 characters")
    .max(60, "Zone label must be at most 60 characters")
    .optional()
    .nullable(),
  deliveryFee: z
    .number()
    .finite()
    .positive("Delivery fee must be greater than 0, up to 2 decimals")
    .optional(),
  estimatedDays: z
    .number()
    .int("Estimated days must be a whole number")
    .min(1, "Estimated days must be at least 1 day")
    .optional(),
  isActive: z.boolean().optional(),
});
