'use client';

import { useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Fuel, Loader2, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUpdateSettingMutation } from '@/hooks/admin/useSettingsMutations';
import { isValidMoneyInput } from '@/lib/admin/settingValidation';
import { formatMoney } from '@/lib/utils';

interface ShippingSettingsSectionProps {
  thresholdValue: number | null;
}

/**
 * Shipping section: the store-wide free-delivery threshold. An empty input
 * means the waiver is disabled (stored as JSON null). Zone CRUD lives on the
 * dedicated Shipping page — this card only links to it.
 */
export function ShippingSettingsSection({ thresholdValue }: ShippingSettingsSectionProps) {
  const t = useTranslations('admin.settings.shipping');
  const locale = useLocale();
  const mutation = useUpdateSettingMutation();

  const schema = useMemo(
    () =>
      z.object({
        // Empty is a valid state: it disables the waiver (sent as JSON null).
        threshold: z.string().refine((value) => value.trim() === '' || isValidMoneyInput(value), t('thresholdInvalid')),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<{ threshold: string }>({
    defaultValues: { threshold: thresholdValue == null ? '' : String(thresholdValue) },
    resolver: zodResolver(schema),
    mode: 'onChange',
  });

  const onSubmit = (values: { threshold: string }) => {
    const raw = values.threshold.trim();
    const payloadValue = raw === '' ? null : Number(raw);
    mutation.mutate(
      { key: 'FREE_SHIPPING_THRESHOLD', payload: { value: payloadValue } },
      {
        onSuccess: () => reset({ threshold: payloadValue == null ? '' : String(payloadValue) }),
      },
    );
  };

  const thresholdActive = thresholdValue != null && thresholdValue > 0;

  return (
    <Card className="border-border bg-card shadow-xs">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <Truck className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">{t('title')}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('description')}</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
              <div>
                <Label htmlFor="settings-free-shipping-threshold" className="text-xs text-muted-foreground">
                  {t('thresholdLabel')}
                </Label>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Input
                    id="settings-free-shipping-threshold"
                    type="number"
                    min={0}
                    step={0.01}
                    inputMode="decimal"
                    className="w-40"
                    placeholder="0.00"
                    aria-invalid={Boolean(errors.threshold)}
                    {...register('threshold')}
                  />
                  <span className="text-xs text-muted-foreground">EGP</span>
                </div>
                {errors.threshold ? (
                  <p className="mt-1 text-xs font-medium text-destructive">{errors.threshold.message}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-foreground">{t('thresholdHint')}</p>
                )}
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Fuel className="h-3 w-3" />
                {thresholdActive
                  ? t('enabled', { amount: formatMoney(thresholdValue, locale) })
                  : t('disabled')}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <Link
                  href="/dashboard/shipping"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
                  {t('zonesLink')}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!isDirty || !isValid || mutation.isPending}>
                  {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t('save')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
