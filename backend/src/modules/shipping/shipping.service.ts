import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError } from "../../shared/errors.js";
import { round2 } from "../../shared/utils/currency.js";
import type {
  CreateShippingZoneInput,
  ShippingRateDto,
  ShippingZoneAdminDto,
  ShippingZoneRecord,
  UpdateShippingZoneInput,
} from "./shipping.types.js";

function hydrateRate(zone: ShippingZoneRecord): ShippingRateDto {
  return {
    id: zone.id,
    governorate: zone.governorate,
    zone: zone.zone,
    deliveryFee: round2(Number(zone.deliveryFee)),
    estimatedDays: zone.estimatedDays,
  };
}

function hydrateAdminZone(zone: ShippingZoneRecord): ShippingZoneAdminDto {
  return {
    id: zone.id,
    governorate: zone.governorate,
    zone: zone.zone,
    // Admin DTO money crosses the wire as a string (admin-shipping-api.md §1).
    deliveryFee: round2(Number(zone.deliveryFee)).toFixed(2),
    estimatedDays: zone.estimatedDays,
    isActive: zone.isActive ?? true,
  };
}

function governorateExistsError(governorate: string, existingZoneId: string): AppError {
  return new AppError(
    `A delivery zone for governorate "${governorate}" already exists. Edit that zone instead.`,
    409,
    "GOVERNORATE_EXISTS",
    true,
    { governorate, existingZoneId },
  );
}

/**
 * List active shipping zones ordered by governorate (public — drives the
 * checkout governorate dropdown). Only `isActive = true` zones are returned.
 */
export async function listActiveRates(): Promise<ShippingRateDto[]> {
  const zones = await prisma.shippingZone.findMany({
    where: { isActive: true },
    orderBy: { governorate: "asc" },
  });
  return zones.map(hydrateRate);
}

/**
 * Delivery fee + estimate for one governorate. 404 when the governorate has no
 * active zone — delivery is unavailable there.
 */
export async function getRateByGovernorate(governorate: string): Promise<ShippingRateDto> {
  const zone = await prisma.shippingZone.findFirst({
    where: { governorate, isActive: true },
  });
  if (!zone) {
    throw new NotFoundError(`No active shipping zone for governorate: ${governorate}`);
  }
  return hydrateRate(zone);
}

// --- Admin CRUD methods (PLAN.md Phase 8 Task 1) ---

/** List all shipping zones including inactive (admin). */
export async function listAllZones(): Promise<ShippingZoneAdminDto[]> {
  const zones = await prisma.shippingZone.findMany({
    orderBy: { governorate: "asc" },
  });
  return zones.map(hydrateAdminZone);
}

/** Get a single shipping zone by id (admin). */
export async function getZoneById(id: string): Promise<ShippingZoneAdminDto> {
  const zone = await prisma.shippingZone.findUnique({
    where: { id },
  });
  if (!zone) {
    throw new NotFoundError(`Shipping zone not found with id: ${id}`);
  }
  return hydrateAdminZone(zone);
}

/** Create a new shipping zone (admin). One zone per governorate (FR-034). */
export async function createZone(input: CreateShippingZoneInput): Promise<ShippingZoneAdminDto> {
  const governorate = input.governorate.trim().toLowerCase();

  const existing = await prisma.shippingZone.findUnique({ where: { governorate } });
  if (existing) {
    throw governorateExistsError(governorate, existing.id);
  }

  try {
    const created = await prisma.shippingZone.create({
      data: {
        governorate,
        zone: input.zone?.trim() ?? null,
        deliveryFee: round2(input.deliveryFee),
        estimatedDays: input.estimatedDays,
        isActive: input.isActive ?? true,
      },
    });
    return hydrateAdminZone(created);
  } catch (error) {
    // Race backstop: the DB unique constraint is the final authority.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const raced = await prisma.shippingZone.findUnique({ where: { governorate } });
      throw governorateExistsError(governorate, raced?.id ?? "");
    }
    throw error;
  }
}

/** Update an existing shipping zone (admin). */
export async function updateZone(
  id: string,
  input: UpdateShippingZoneInput,
): Promise<ShippingZoneAdminDto> {
  const existing = await prisma.shippingZone.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Shipping zone not found with id: ${id}`);
  }

  const nextGovernorate = input.governorate
    ? input.governorate.trim().toLowerCase()
    : existing.governorate;

  if (nextGovernorate !== existing.governorate) {
    const collision = await prisma.shippingZone.findUnique({
      where: { governorate: nextGovernorate },
    });
    if (collision && collision.id !== id) {
      throw governorateExistsError(nextGovernorate, collision.id);
    }
  }

  try {
    const updated = await prisma.shippingZone.update({
      where: { id },
      data: {
        ...(input.governorate ? { governorate: nextGovernorate } : {}),
        ...(input.zone !== undefined ? { zone: input.zone?.trim() ?? null } : {}),
        ...(input.deliveryFee !== undefined ? { deliveryFee: round2(input.deliveryFee) } : {}),
        ...(input.estimatedDays !== undefined ? { estimatedDays: input.estimatedDays } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });
    return hydrateAdminZone(updated);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const raced = await prisma.shippingZone.findUnique({ where: { governorate: nextGovernorate } });
      throw governorateExistsError(nextGovernorate, raced?.id ?? "");
    }
    throw error;
  }
}

/** Delete a shipping zone (admin). */
export async function deleteZone(id: string): Promise<void> {
  const existing = await prisma.shippingZone.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Shipping zone not found with id: ${id}`);
  }
  await prisma.shippingZone.delete({ where: { id } });
}
