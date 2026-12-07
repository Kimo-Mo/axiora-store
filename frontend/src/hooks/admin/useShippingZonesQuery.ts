import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/services/admin/adminApi';
import { adminQueryKeys } from './queryKeys';
import type { AdminShippingZoneDto } from '@/types/admin/shipping';

/** All delivery zones, including inactive ones (FR-029). */
export function useShippingZonesQuery() {
  return useQuery<AdminShippingZoneDto[]>({
    queryKey: adminQueryKeys.shippingZones(),
    queryFn: () => adminApi.listShippingZones(),
  });
}
