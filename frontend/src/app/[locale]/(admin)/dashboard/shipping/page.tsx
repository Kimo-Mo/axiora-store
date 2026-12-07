'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MapPin, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useShippingZonesQuery } from '@/hooks/admin/useShippingZonesQuery';
import { useUpdateShippingZoneMutation } from '@/hooks/admin/useShippingZoneMutations';
import { ShippingZonesTable } from '@/components/admin/shipping/ShippingZonesTable';
import { ShippingZoneFormDialog } from '@/components/admin/shipping/ShippingZoneFormDialog';
import { ShippingZoneDeleteDialog } from '@/components/admin/shipping/ShippingZoneDeleteDialog';
import type { AdminShippingZoneDto } from '@/types/admin/shipping';

export default function AdminShippingPage() {
  const t = useTranslations('admin.shipping');
  const { data, isLoading } = useShippingZonesQuery();
  const updateMutation = useUpdateShippingZoneMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminShippingZoneDto | null>(null);
  const [deleting, setDeleting] = useState<AdminShippingZoneDto | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const zones = data ?? [];

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (zone: AdminShippingZoneDto) => {
    setEditing(zone);
    setFormOpen(true);
  };

  const toggleActive = (zone: AdminShippingZoneDto, isActive: boolean) => {
    setTogglingId(zone.id);
    updateMutation.mutate(
      { id: zone.id, payload: { isActive } },
      { onSettled: () => setTogglingId(null) },
    );
  };

  return (
    <div className="space-y-4 pb-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">{t('title')}</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">{t('subtitle')}</p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t('addZone')}
        </Button>
      </div>

      <Card className="border-border bg-card shadow-xs">
        <CardContent className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-foreground">{t('tableTitle')}</h2>
            {!isLoading && (
              <span className="text-xs text-muted-foreground">
                {t('zoneCount', { count: zones.length })}
              </span>
            )}
          </div>

          {!isLoading && zones.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <MapPin className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('emptyTitle')}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{t('emptyHint')}</p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                {t('addZone')}
              </Button>
            </div>
          ) : (
            <ShippingZonesTable
              zones={zones}
              isLoading={isLoading}
              togglingId={togglingId}
              onToggleActive={toggleActive}
              onEdit={openEdit}
              onDelete={setDeleting}
            />
          )}
        </CardContent>
      </Card>

      <ShippingZoneFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        zone={editing}
      />

      <ShippingZoneDeleteDialog zone={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}
