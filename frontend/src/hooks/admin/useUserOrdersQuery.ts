import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/services/admin/adminApi';
import type { AdminOrderListResultDto } from '@/types/admin/orders';

/**
 * Orders for one customer (admin view), sourced from the real admin list with
 * an exact `userId` filter. Backs the users screen's profile modal.
 */
export function useUserOrdersQuery(userId: string | null) {
  return useQuery<AdminOrderListResultDto>({
    queryKey: ['admin', 'user-orders', userId],
    queryFn: () => adminApi.listOrders({ page: 1, limit: 10, userId: userId ?? undefined }),
    enabled: !!userId,
  });
}
