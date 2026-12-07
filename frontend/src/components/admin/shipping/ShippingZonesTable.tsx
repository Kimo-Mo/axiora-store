'use client';

import { useTranslations } from 'next-intl';
import { Pencil, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { AdminShippingZoneDto } from '@/types/admin/shipping';

interface ShippingZonesTableProps {
  zones: AdminShippingZoneDto[];
  isLoading: boolean;
  togglingId: string | null;
  onToggleActive: (zone: AdminShippingZoneDto, isActive: boolean) => void;
  onEdit: (zone: AdminShippingZoneDto) => void;
  onDelete: (zone: AdminShippingZoneDto) => void;
}

export function ShippingZonesTable({
  zones,
  isLoading,
  togglingId,
  onToggleActive,
  onEdit,
  onDelete,
}: ShippingZonesTableProps) {
  const t = useTranslations('admin.shipping.table');
  const tGov = useTranslations('checkout.governorates');

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('governorate')}</TableHead>
            <TableHead>{t('zone')}</TableHead>
            <TableHead className="text-end">{t('deliveryFee')}</TableHead>
            <TableHead className="text-end">{t('estimatedDays')}</TableHead>
            <TableHead className="text-center">{t('active')}</TableHead>
            <TableHead className="text-end">{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {zones.map((zone) => (
            <TableRow key={zone.id}>
              <TableCell className="font-medium">
                {tGov.has(zone.governorate) ? tGov(zone.governorate) : zone.governorate}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{zone.zone ?? '—'}</TableCell>
              <TableCell className="text-end font-semibold whitespace-nowrap">
                EGP {zone.deliveryFee}
              </TableCell>
              <TableCell className="text-end text-sm">{zone.estimatedDays}</TableCell>
              <TableCell className="text-center">
                <Switch
                  checked={zone.isActive}
                  disabled={togglingId === zone.id}
                  onCheckedChange={(checked) => onToggleActive(zone, checked)}
                  aria-label={t('toggleActive', { governorate: zone.governorate })}
                />
              </TableCell>
              <TableCell className="text-end">
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(zone)}
                    title={t('edit')}
                  >
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">{t('edit')}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(zone)}
                    title={t('delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">{t('delete')}</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
