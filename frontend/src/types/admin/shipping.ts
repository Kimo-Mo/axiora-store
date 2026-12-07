/**
 * Admin shipping-zone DTOs — mirror the admin projection in
 * `backend/src/modules/shipping/shipping.types.ts`
 * (contracts/admin-shipping-api.md). The public storefront rate type keeps a
 * numeric `deliveryFee`; the admin wire format is a 2-decimal string.
 */

export interface AdminShippingZoneDto {
  id: string;
  governorate: string;
  zone: string | null;
  deliveryFee: string;
  estimatedDays: number;
  isActive: boolean;
}

export interface CreateShippingZonePayload {
  governorate: string;
  zone?: string | null;
  deliveryFee: number;
  estimatedDays: number;
  isActive?: boolean;
}

export type UpdateShippingZonePayload = Partial<CreateShippingZonePayload>;
