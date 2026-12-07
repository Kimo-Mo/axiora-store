import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { adminApi } from '@/services/admin/adminApi';
import { getApiErrorCode, getApiErrorMessage } from '@/lib/api/error';
import { adminQueryKeys } from './queryKeys';
import type { AdminStatusChangePayload } from '@/types/admin/orders';

/** Invalidate every view that can show this order after a mutation. */
function useOrderInvalidation(orderNumber: string) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'user-orders'] }),
      queryClient.invalidateQueries({ queryKey: adminQueryKeys.orderDetail(orderNumber) }),
    ]);
  };
}

/** Status change; a race conflict is summarized in the admin's language (FR-023). */
export function useAdminUpdateOrderStatusMutation(orderNumber: string) {
  const t = useTranslations('admin.orders.status');
  const invalidate = useOrderInvalidation(orderNumber);

  return useMutation({
    mutationFn: (payload: AdminStatusChangePayload) =>
      adminApi.updateOrderStatus(orderNumber, payload),
    onSuccess: async () => {
      // useOrderInvalidation already covers detail + list caches.
      await invalidate();
      toast.success(t('updated'));
    },
    onError: (error) => {
      toast.error(
        getApiErrorCode(error) === 'CONFLICT'
          ? t('conflict')
          : getApiErrorMessage(error, t('updateFailed')),
      );
    },
  });
}

/** Explicit cancellation with optional reason; releases reserved stock. */
export function useAdminCancelOrderMutation(orderNumber: string) {
  const t = useTranslations('admin.orders.cancel');
  const invalidate = useOrderInvalidation(orderNumber);

  return useMutation({
    mutationFn: (reason?: string) => adminApi.cancelOrder(orderNumber, reason),
    onSuccess: async (result) => {
      await invalidate();
      if (result.refundRecorded) {
        toast.success(t('refundNotice'));
      } else {
        toast.success(t('success'));
      }
    },
    onError: (error) => {
      toast.error(
        getApiErrorCode(error) === 'CONFLICT'
          ? t('notCancellable')
          : getApiErrorMessage(error, t('failed')),
      );
    },
  });
}
