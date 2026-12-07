'use client';

import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  useCreateShippingZoneMutation,
  useUpdateShippingZoneMutation,
} from '@/hooks/admin/useShippingZoneMutations';
import { getApiErrorCode } from '@/lib/api/error';
import type { AdminShippingZoneDto } from '@/types/admin/shipping';

interface ShippingZoneFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zone: AdminShippingZoneDto | null;
}

export function ShippingZoneFormDialog({ open, onOpenChange, zone }: ShippingZoneFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {open && (
          <ShippingZoneForm key={zone?.id ?? 'new'} zone={zone} onClose={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Form body mounted fresh on every open, so initial state always matches the
 * selected zone without an effect-based reset.
 */
function ShippingZoneForm({
  zone,
  onClose,
}: {
  zone: AdminShippingZoneDto | null;
  onClose: () => void;
}) {
  const t = useTranslations('admin.shipping.form');
  const createMutation = useCreateShippingZoneMutation();
  const updateMutation = useUpdateShippingZoneMutation();

  const [governorate, setGovernorate] = useState(zone?.governorate ?? '');
  const [zoneLabel, setZoneLabel] = useState(zone?.zone ?? '');
  const [deliveryFee, setDeliveryFee] = useState(zone ? String(Number(zone.deliveryFee)) : '');
  const [estimatedDays, setEstimatedDays] = useState(zone ? String(zone.estimatedDays) : '1');
  const [isActive, setIsActive] = useState(zone ? zone.isActive : true);
  const [hasGovernorateConflict, setHasGovernorateConflict] = useState(false);

  const fee = Number(deliveryFee);
  const days = Number(estimatedDays);
  const isValid =
    governorate.trim().length >= 2 &&
    governorate.trim().length <= 60 &&
    Number.isFinite(fee) &&
    fee > 0 &&
    Number.isInteger(days) &&
    days >= 1;

  const pending = createMutation.isPending || updateMutation.isPending;

  const submit = () => {
    if (!isValid) return;
    setHasGovernorateConflict(false);
    const onError = (error: unknown) => {
      if (getApiErrorCode(error) === 'GOVERNORATE_EXISTS') {
        setHasGovernorateConflict(true);
      }
    };
    const payload = {
      governorate: governorate.trim().toLowerCase(),
      zone: zoneLabel.trim() ? zoneLabel.trim() : null,
      deliveryFee: fee,
      estimatedDays: days,
      isActive,
    };
    if (zone) {
      updateMutation.mutate({ id: zone.id, payload }, { onSuccess: onClose, onError });
    } else {
      createMutation.mutate(payload, { onSuccess: onClose, onError });
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{zone ? t('editTitle') : t('createTitle')}</DialogTitle>
        <DialogDescription>{t('description')}</DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div>
          <Label htmlFor="zone-governorate" className="text-xs text-muted-foreground">
            {t('governorate')} *
          </Label>
          <Input
            id="zone-governorate"
            className="mt-1"
            value={governorate}
            maxLength={60}
            onChange={(event) => {
              setGovernorate(event.target.value);
              setHasGovernorateConflict(false);
            }}
            placeholder={t('governoratePlaceholder')}
          />
          <p className="mt-1 text-[11px] text-muted-foreground">{t('governorateHint')}</p>
          {hasGovernorateConflict && (
            <p className="mt-1 text-xs font-medium text-destructive">{t('governorateExists')}</p>
          )}
        </div>

        <div>
          <Label htmlFor="zone-label" className="text-xs text-muted-foreground">
            {t('zoneLabel')}
          </Label>
          <Input
            id="zone-label"
            className="mt-1"
            value={zoneLabel}
            maxLength={60}
            onChange={(event) => setZoneLabel(event.target.value)}
            placeholder={t('zonePlaceholder')}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="zone-fee" className="text-xs text-muted-foreground">
              {t('deliveryFee')} (EGP) *
            </Label>
            <Input
              id="zone-fee"
              className="mt-1"
              type="number"
              min={0.01}
              step={0.01}
              inputMode="decimal"
              value={deliveryFee}
              onChange={(event) => setDeliveryFee(event.target.value)}
            />
            <p className="mt-1 text-[11px] text-muted-foreground">{t('feeHint')}</p>
          </div>
          <div>
            <Label htmlFor="zone-days" className="text-xs text-muted-foreground">
              {t('estimatedDays')} *
            </Label>
            <Input
              id="zone-days"
              className="mt-1"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={estimatedDays}
              onChange={(event) => setEstimatedDays(event.target.value)}
            />
            <p className="mt-1 text-[11px] text-muted-foreground">{t('daysHint')}</p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3">
          <div>
            <div className="text-sm font-medium text-foreground">{t('active')}</div>
            <p className="text-[11px] text-muted-foreground">{t('activeHint')}</p>
          </div>
          <Switch checked={isActive} onCheckedChange={setIsActive} />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button type="button" disabled={!isValid || pending} onClick={submit}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {zone ? t('save') : t('create')}
        </Button>
      </DialogFooter>
    </>
  );
}
