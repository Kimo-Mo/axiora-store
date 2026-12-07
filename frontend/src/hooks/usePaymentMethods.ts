'use client';

import { useQuery } from '@tanstack/react-query';
import { paymentService } from '@/services/payment.service';
import type { PaymentMethodsDto, StorePaymentMethod } from '@/types/payment';

export const paymentKeys = {
  methods: ['payment-methods'] as const,
};

/**
 * Payment methods the store currently offers (public, read-only).
 *
 * These are capability flags an admin owns, so they can change at any time
 * (Phase 13 payment settings). Always refetch on mount: a stale list must never
 * keep offering a method the backend would now refuse (FR-043/FR-016).
 */
export function usePaymentMethods() {
  const { data, isLoading, isError, refetch } = useQuery<PaymentMethodsDto>({
    queryKey: paymentKeys.methods,
    queryFn: () => paymentService.getPaymentMethods(),
    staleTime: 0,
  });

  const methods = (data?.methods ?? [])
    .filter((entry) => entry.enabled)
    .map((entry) => entry.method);

  return {
    methods,
    currency: data?.currency ?? 'EGP',
    isLoading,
    isError,
    refetch,
  };
}

/**
 * First selectable method once the list resolves: COD when available (the
 * historical default and the one that always works), otherwise whatever single
 * method is enabled. Keeping this derived rather than stored avoids an effect
 * that writes state on render.
 */
export function preferredMethod(methods: StorePaymentMethod[]): StorePaymentMethod | null {
  if (methods.includes('COD')) return 'COD';
  return methods[0] ?? null;
}