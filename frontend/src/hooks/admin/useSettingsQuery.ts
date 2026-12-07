import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/services/admin/adminApi';
import { adminQueryKeys } from './queryKeys';
import type { AdminSettingsDto } from '@/types/admin/settings';

/**
 * The settings registry values plus the derived payment status — one fetch
 * feeds the Payments, Shipping and Inventory cards on the Settings page.
 */
export function useSettingsQuery() {
  return useQuery<AdminSettingsDto>({
    queryKey: adminQueryKeys.settings(),
    queryFn: () => adminApi.listSettings(),
  });
}
