'use client';

import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/services/admin/adminApi';
import type { PublicSettingsDto } from '@/types/admin/settings';

/** Public, non-sensitive storefront settings (COD fee, free-delivery threshold). */
export const publicSettingsKey = ['settings', 'public'] as const;

/**
 * Storefront display values only — checkout totals keep coming from
 * POST /checkout/quote.
 *
 * Always refetch on mount (`staleTime: 0`), like the payment-methods list: an
 * admin change must be visible on the very next visit, and the admin settings
 * mutation also invalidates this key on success.
 */
export function usePublicSettings() {
  const { data, isLoading, isError } = useQuery<PublicSettingsDto>({
    queryKey: publicSettingsKey,
    queryFn: () => adminApi.getPublicSettings(),
    staleTime: 0,
  });

  const settings = data?.settings ?? [];

  const codFee = settings.find((setting) => setting.key === 'COD_FEE')?.value ?? null;
  const freeShippingThreshold =
    settings.find((setting) => setting.key === 'FREE_SHIPPING_THRESHOLD')?.value ?? null;

  return { codFee, freeShippingThreshold, isLoading, isError };
}
