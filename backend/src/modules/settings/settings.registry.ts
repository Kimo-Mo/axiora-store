import { Prisma } from "@prisma/client";
import { z } from "zod";

/**
 * The settings registry — the single typed definition of every store setting
 * (PLAN Phase 13, tasks 3–4).
 *
 * Each entry owns:
 *  - `schema`:  the Zod shape an admin PATCH body value must satisfy;
 *  - `isPublic`: whether GET /api/v1/settings/public may return the key;
 *  - `default`: what the store runs on while the key has no row.
 *
 * Stored values are plain JSON — a number, or JSON `null` for the free-delivery
 * threshold, which is the documented "feature disabled" state. Legacy rows from
 * earlier phases may still hold wrapper objects (`{ amount: n }`,
 * `{ quantity: n }`); `readStoredSettingValue` normalizes them so an existing
 * database keeps behaving until the next seed, while PATCH always writes the
 * canonical bare shape.
 *
 * Readers deliberately stay forgiving: a malformed row degrades to the key's
 * default instead of taking checkout down.
 */

/** A finite, non-negative amount with at most 2 decimals (EGP money). */
export const moneyValueSchema = z
  .number()
  .finite()
  .min(0)
  .refine(
    (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
    "Value supports at most 2 decimal places",
  );

/** A money amount or JSON null — `null` means the feature is disabled. */
export const nullableMoneyValueSchema = moneyValueSchema.nullable();

/** A finite, non-negative integer (units). */
export const integerCountValueSchema = z.number().finite().int().min(0);

export interface SettingDefinition {
  schema: z.ZodType;
  isPublic: boolean;
  default: number | null;
}

const registry = {
  COD_FEE: { schema: moneyValueSchema, isPublic: true, default: 0 },
  FREE_SHIPPING_THRESHOLD: { schema: nullableMoneyValueSchema, isPublic: true, default: null },
  LOW_STOCK_THRESHOLD: { schema: integerCountValueSchema, isPublic: false, default: 5 },
} as const satisfies Record<string, SettingDefinition>;

export type SettingKey = keyof typeof registry;

/** Canonical stored value of a registered key: a number, or null (threshold only). */
export type SettingValue = number | null;

/** Every registered key, in declaration order. */
export const SETTING_KEYS = Object.keys(registry) as SettingKey[];

/** Keys the storefront projection may return — LOW_STOCK_THRESHOLD is never on it. */
export const PUBLIC_SETTING_KEYS = SETTING_KEYS.filter((key) => registry[key].isPublic);

export function getSettingDefinition(key: string): SettingDefinition | null {
  return Object.prototype.hasOwnProperty.call(registry, key)
    ? registry[key as SettingKey]
    : null;
}

export function getSettingDefault<K extends SettingKey>(key: K): (typeof registry)[K]["default"] {
  return registry[key].default;
}

// ── Stored-value readers ─────────────────────────────────────────────────────

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Prisma models JSON null in a required `Json` column through the `JsonNull`
 * sentinel; SQL NULL cannot occur under the `NOT NULL` constraint. Both the
 * sentinel and a plain JavaScript null are normalized here so the reader
 * behaves the same either way.
 */
function isJsonNull(value: unknown): boolean {
  return value === null || value === undefined || value === Prisma.JsonNull || value === Prisma.DbNull;
}

/** First finite number found among the legacy wrapper-object fields. */
function legacyNumberField(value: unknown, fields: string[]): number | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  for (const field of fields) {
    const candidate = finiteNumber(record[field]);
    if (candidate !== null) return candidate;
  }
  return null;
}

/**
 * Normalize a stored row value to the key's canonical type. The threshold's
 * "disabled" state is JSON null; a zero (also valid) behaves as disabled via
 * the waiver's activation rule on the reading side.
 */
export function readStoredSettingValue(key: SettingKey, raw: unknown): SettingValue {
  const fallback = registry[key].default;
  if (isJsonNull(raw)) return key === "FREE_SHIPPING_THRESHOLD" ? null : fallback;

  const direct = finiteNumber(raw) ?? legacyNumberField(raw, ["amount", "quantity", "threshold"]);
  if (direct === null || direct < 0) return fallback;

  if (key === "LOW_STOCK_THRESHOLD") {
    return Number.isInteger(direct) ? direct : fallback;
  }
  return direct;
}
