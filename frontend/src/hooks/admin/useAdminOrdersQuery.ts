import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { adminApi } from '@/services/admin/adminApi';
import { adminQueryKeys } from './queryKeys';
import type { AdminOrderListParams, AdminOrderListResultDto } from '@/types/admin/orders';

/**
 * Admin order list against the real Express endpoint. Filters/pagination are
 * part of the query key so every combination caches independently, and
 * `keepPreviousData` keeps the table stable while the next page loads.
 */
export function useAdminOrdersQuery(params: AdminOrderListParams) {
  return useQuery<AdminOrderListResultDto>({
    queryKey: adminQueryKeys.orders(params),
    queryFn: () => adminApi.listOrders(params),
    placeholderData: keepPreviousData,
  });
}
