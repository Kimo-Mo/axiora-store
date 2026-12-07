import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/services/admin/adminApi';
import { adminQueryKeys } from './queryKeys';
import type { AdminOrderDto } from '@/types/admin/orders';

export function useAdminOrderDetailQuery(orderNumber: string, enabled: boolean = true) {
  return useQuery<AdminOrderDto>({
    queryKey: adminQueryKeys.orderDetail(orderNumber),
    queryFn: () => adminApi.getOrder(orderNumber),
    enabled: enabled && !!orderNumber,
  });
}
