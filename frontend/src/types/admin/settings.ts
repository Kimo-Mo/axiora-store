/**
 * Admin settings DTOs — mirror `backend/src/modules/settings/settings.service.ts`
 * and the settings registry. Values are plain JSON numbers; the free-delivery
 * threshold is `null` while the feature is disabled.
 */

export type SettingKey = 'COD_FEE' | 'FREE_SHIPPING_THRESHOLD' | 'LOW_STOCK_THRESHOLD';

export interface AdminSettingDto {
  key: SettingKey;
  value: number | null;
  /** ISO timestamp of the stored row, or null while the key has no row yet. */
  updatedAt: string | null;
}

export interface PaymentStatusDto {
  /** Derived by the backend: COD always; ONLINE only when the gateway is configured. */
  enabledPaymentMethods: Array<'COD' | 'ONLINE'>;
  /** Gateway readiness from env presence. No secrets are ever included. */
  onlineGatewayStatus: boolean;
}

export interface AdminSettingsDto {
  settings: AdminSettingDto[];
  paymentStatus: PaymentStatusDto;
}

export interface UpdateSettingPayload {
  value: number | null;
}

/** Public storefront projection: only the registry keys marked public. */
export interface PublicSettingsDto {
  settings: AdminSettingDto[];
}

/** The stored value of one registered key (server applies the registry default when the row is absent). */
export function getSettingValue(settings: AdminSettingDto[] | undefined, key: SettingKey): number | null {
  return settings?.find((setting) => setting.key === key)?.value ?? null;
}
