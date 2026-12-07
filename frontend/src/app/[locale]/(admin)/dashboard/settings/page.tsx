'use client';

import { useTranslations } from 'next-intl';
import { RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSettingsQuery } from '@/hooks/admin/useSettingsQuery';
import { PaymentsSettingsSection } from '@/components/admin/settings/PaymentsSettingsSection';
import { ShippingSettingsSection } from '@/components/admin/settings/ShippingSettingsSection';
import { InventorySettingsSection } from '@/components/admin/settings/InventorySettingsSection';
import { getSettingValue } from '@/types/admin/settings';

/**
 * Admin Settings (Phase 13 tasks 3–4): three independently saved sections —
 * Payments, Shipping, Inventory. Every value is stored server-side and read
 * back through the settings service; the page never computes an amount.
 */
export default function AdminSettingsPage() {
  const t = useTranslations('admin.settings');
  const { data, isLoading, isError, refetch } = useSettingsQuery();

  return (
    <div className="space-y-4 pb-12">
      <div>
        <h1 className="text-xl font-bold text-foreground">{t('title')}</h1>
        <p className="mt-0.5 text-xs text-muted-foreground">{t('subtitle')}</p>
      </div>

      {isLoading && (
        <div className="space-y-4">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-52 w-full" />
          <Skeleton className="h-52 w-full" />
        </div>
      )}

      {isError && !data && (
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm font-medium text-foreground">{t('errors.loadFailed')}</p>
            <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
              <RefreshCcw className="h-4 w-4" />
              {t('errors.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      {data && (
        <div className="space-y-4">
          <PaymentsSettingsSection
            codFeeValue={getSettingValue(data.settings, 'COD_FEE')}
            paymentStatus={data.paymentStatus}
          />
          <ShippingSettingsSection
            thresholdValue={getSettingValue(data.settings, 'FREE_SHIPPING_THRESHOLD')}
          />
          <InventorySettingsSection
            lowStockValue={getSettingValue(data.settings, 'LOW_STOCK_THRESHOLD')}
          />
        </div>
      )}
    </div>
  );
}
