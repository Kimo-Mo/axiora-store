import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { adminApi } from '@/services/admin/adminApi';
import { getApiErrorDetail, getApiErrorMessage } from '@/lib/api/error';
import { publicSettingsKey } from '@/hooks/usePublicSettings';
import { ADMIN_DASHBOARD_STATS_KEY } from './useAdminDashboardStatsQuery';
import { adminQueryKeys } from './queryKeys';
import type { SettingKey, UpdateSettingPayload } from '@/types/admin/settings';

/**
 * Persist one setting through PATCH /admin/settings/:key.
 *
 * Invalidations cover everything the changed value can influence: the admin
 * settings query, the public storefront projection (display only), and the
 * dashboard KPIs whose low-stock count depends on the threshold.
 */
export function useUpdateSettingMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations('admin.settings.toasts');

  return useMutation({
    mutationFn: ({ key, payload }: { key: SettingKey; payload: UpdateSettingPayload }) =>
      adminApi.updateSetting(key, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminQueryKeys.settings() }),
        queryClient.invalidateQueries({ queryKey: publicSettingsKey }),
        queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_STATS_KEY }),
      ]);
      toast.success(t('updated'));
    },
    onError: (error) =>
      toast.error(getApiErrorDetail(error, 'reason') ?? getApiErrorMessage(error, t('updateFailed'))),
  });
}
