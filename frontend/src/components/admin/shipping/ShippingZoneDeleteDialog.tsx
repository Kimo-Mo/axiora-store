'use client';

import { useTranslations } from 'next-intl';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useDeleteShippingZoneMutation } from '@/hooks/admin/useShippingZoneMutations';
import type { AdminShippingZoneDto } from '@/types/admin/shipping';

interface ShippingZoneDeleteDialogProps {
  zone: AdminShippingZoneDto | null;
  onClose: () => void;
}

export function ShippingZoneDeleteDialog({ zone, onClose }: ShippingZoneDeleteDialogProps) {
  const t = useTranslations('admin.shipping.delete');
  const mutation = useDeleteShippingZoneMutation();

  return (
    <Dialog open={!!zone} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>
            {zone ? t('description', { governorate: zone.governorate }) : ''}
          </DialogDescription>
        </DialogHeader>

        <p className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-foreground">
          {t('warning')}
        </p>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!zone || mutation.isPending}
            onClick={() => zone && mutation.mutate(zone.id, { onSuccess: onClose })}
          >
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
