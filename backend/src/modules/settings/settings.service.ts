import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { NotFoundError, ValidationError } from "../../shared/errors.js";
import { isPaymentProviderConfigured } from "../payments/payment-provider.factory.js";
import type { StorePaymentMethod } from "../payments/payments.types.js";
import {
  PUBLIC_SETTING_KEYS,
  SETTING_KEYS,
  getSettingDefault,
  getSettingDefinition,
  readStoredSettingValue,
  type SettingKey,
  type SettingValue,
} from "./settings.registry.js";

/**
 * Settings service — the single source of truth for every store setting.
 *
 * The checkout quote/order totals (COD fee, free-delivery threshold), the
 * low-stock logic and both settings endpoints all read through this module:
 * there is no second reader and no hardcoded fee or threshold anywhere.
 *
 * Getters accept an optional Prisma client so order creation can read the
 * values inside its own transaction while every other caller uses the shared
 * `prisma` instance.
 */
type SettingsClient = Pick<Prisma.TransactionClient, "setting">;

export interface SettingDto {
  key: SettingKey;
  value: SettingValue;
  /** ISO timestamp of the stored row, or null while the key has no row yet. */
  updatedAt: string | null;
}

export interface PaymentStatusDto {
  /**
   * Methods a customer may actually choose, derived by the backend:
   * COD always; ONLINE only when the payment gateway is configured. Read-only
   * by construction — there is no stored toggle to contradict it.
   */
  enabledPaymentMethods: StorePaymentMethod[];
  /** Gateway readiness derived from env presence. Never any credential value. */
  onlineGatewayStatus: boolean;
}

export interface AdminSettingsDto {
  settings: SettingDto[];
  paymentStatus: PaymentStatusDto;
}

/** Storefront projection: exactly the registry keys marked public. */
export interface PublicSettingsDto {
  settings: SettingDto[];
}

function hydrate(key: SettingKey, row: { value: Prisma.JsonValue; updatedAt: Date } | null): SettingDto {
  return {
    key,
    value: readStoredSettingValue(key, row?.value),
    updatedAt: row?.updatedAt.toISOString() ?? null,
  };
}

async function loadSettings(client: SettingsClient): Promise<SettingDto[]> {
  const rows = await client.setting.findMany({
    where: { key: { in: [...SETTING_KEYS] } },
  });
  const byKey = new Map(rows.map((row) => [row.key as SettingKey, row]));
  return SETTING_KEYS.map((key) => hydrate(key, byKey.get(key) ?? null));
}

// ── Admin reads ──────────────────────────────────────────────────────────────

/** Every registered setting, plus the derived payment status for the UI. */
export async function listSettings(): Promise<AdminSettingsDto> {
  return {
    settings: await loadSettings(prisma),
    paymentStatus: getPaymentStatus(),
  };
}

// ── Admin writes (PATCH /admin/settings/:key) ────────────────────────────────

/**
 * Update a registered setting, creating its row when it has none yet.
 * Unknown keys are a 404 — only registry entries exist; validation runs
 * against that key's Zod schema.
 */
export async function updateSetting(key: string, value: unknown): Promise<SettingDto> {
  const definition = getSettingDefinition(key);
  if (!definition) {
    throw new NotFoundError(`Unknown setting: ${key}`);
  }

  const parsed = definition.schema.safeParse(value);
  if (!parsed.success) {
    throw new ValidationError(`Invalid value for setting ${key}`, {
      key,
      reason: parsed.error.issues[0]?.message ?? "Value does not match the expected shape",
    });
  }

  const canonicalKey = key as SettingKey;
  const storedValue = parsed.data === null ? Prisma.JsonNull : parsed.data;

  const row = await prisma.setting.upsert({
    where: { key: canonicalKey },
    create: { key: canonicalKey, value: storedValue as Prisma.InputJsonValue },
    update: { value: storedValue },
  });

  return {
    key: canonicalKey,
    value: readStoredSettingValue(canonicalKey, row.value),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// ── Typed getters (quote / order / low-stock logic read through these) ───────

async function readSetting(client: SettingsClient, key: SettingKey): Promise<SettingValue> {
  const row = await client.setting.findUnique({ where: { key } });
  return readStoredSettingValue(key, row?.value);
}

/** COD surcharge in EGP; 0 while unset. */
export async function getCodFee(client: SettingsClient = prisma): Promise<number> {
  const value = await readSetting(client, "COD_FEE");
  return value ?? getSettingDefault("COD_FEE");
}

/**
 * Free-delivery threshold in EGP; `null` when the waiver is disabled (no row,
 * JSON null, or a malformed legacy row). A stored 0 also never activates the
 * waiver — the activation rule requires a threshold above zero.
 */
export async function getFreeShippingThreshold(client: SettingsClient = prisma): Promise<number | null> {
  return readSetting(client, "FREE_SHIPPING_THRESHOLD");
}

/** Low-stock threshold in units; safe default while unset. */
export async function getLowStockThreshold(client: SettingsClient = prisma): Promise<number> {
  const value = await readSetting(client, "LOW_STOCK_THRESHOLD");
  return value ?? getSettingDefault("LOW_STOCK_THRESHOLD");
}

// ── Payment status (derived — no stored toggle exists) ───────────────────────

export function getEnabledPaymentMethods(): StorePaymentMethod[] {
  const methods: StorePaymentMethod[] = ["COD"];
  if (isPaymentProviderConfigured()) {
    methods.push("ONLINE");
  }
  return methods;
}

export function getPaymentStatus(): PaymentStatusDto {
  return {
    enabledPaymentMethods: getEnabledPaymentMethods(),
    onlineGatewayStatus: isPaymentProviderConfigured(),
  };
}

// ── Public storefront projection ─────────────────────────────────────────────

/**
 * Allow-list projection built from the registry's public keys only
 * (COD_FEE, FREE_SHIPPING_THRESHOLD). LOW_STOCK_THRESHOLD and any secret are
 * unreachable from here by construction — the list is derived, not curated.
 */
export async function getPublicSettings(): Promise<PublicSettingsDto> {
  const settings = await loadSettings(prisma);
  return {
    settings: settings.filter((setting) => PUBLIC_SETTING_KEYS.includes(setting.key)),
  };
}
