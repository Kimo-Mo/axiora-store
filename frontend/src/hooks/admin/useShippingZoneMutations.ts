import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { adminApi } from '@/services/admin/adminApi';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api/error';
import { adminQueryKeys } from './queryKeys';
import type { CreateShippingZonePayload, UpdateShippingZonePayload } from '@/types/admin/shipping';

export function useCreateShippingZoneMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations('admin.shipping.toasts');

  return useMutation({
    mutationFn: (payload: CreateShippingZonePayload) => adminApi.createShippingZone(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.shippingZones() });
      toast.success(t('created'));
    },
    onError: (error) => {
      // The form shows this one inline, localized (FR-034, FR-057).
      if (getApiErrorCode(error) === 'GOVERNORATE_EXISTS') return;
      toast.error(getApiErrorMessage(error, t('createFailed')));
    },
  });
}

export function useUpdateShippingZoneMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations('admin.shipping.toasts');

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateShippingZonePayload }) =>
      adminApi.updateShippingZone(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.shippingZones() });
      toast.success(t('updated'));
    },
    onError: (error) => {
      if (getApiErrorCode(error) === 'GOVERNORATE_EXISTS') return;
      toast.error(getApiErrorMessage(error, t('updateFailed')));
    },
  });
}

export function useDeleteShippingZoneMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations('admin.shipping.toasts');

  return useMutation({
    mutationFn: (id: string) => adminApi.deleteShippingZone(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.shippingZones() });
      toast.success(t('deleted'));
    },
    onError: (error) => toast.error(getApiErrorMessage(error, t('deleteFailed'))),
  });
}
