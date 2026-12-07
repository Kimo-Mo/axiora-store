'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Boxes, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUpdateSettingMutation } from '@/hooks/admin/useSettingsMutations';
import { isValidIntegerCountInput } from '@/lib/admin/settingValidation';

interface InventorySettingsSectionProps {
  lowStockValue: number | null;
}

/**
 * Inventory section: the store-wide low-stock threshold, in units. The value
 * is server-owned — the inventory and dashboard screens read it back through
 * the same settings service.
 */
export function InventorySettingsSection({ lowStockValue }: InventorySettingsSectionProps) {
  const t = useTranslations('admin.settings.inventory');
  const mutation = useUpdateSettingMutation();

  const schema = useMemo(
    () =>
      z.object({
        lowStock: z
          .string()
          .trim()
          .min(1, t('thresholdRequired'))
          .refine(isValidIntegerCountInput, t('thresholdInvalid')),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<{ lowStock: string }>({
    defaultValues: { lowStock: lowStockValue == null ? '' : String(lowStockValue) },
    resolver: zodResolver(schema),
    mode: 'onChange',
  });

  const onSubmit = (values: { lowStock: string }) => {
    const lowStock = Number(values.lowStock);
    mutation.mutate(
      { key: 'LOW_STOCK_THRESHOLD', payload: { value: lowStock } },
      { onSuccess: () => reset({ lowStock: String(lowStock) }) },
    );
  };

  return (
    <Card className="border-border bg-card shadow-xs">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <Boxes className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">{t('title')}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('description')}</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3">
              <div>
                <Label htmlFor="settings-low-stock-threshold" className="text-xs text-muted-foreground">
                  {t('thresholdLabel')}
                </Label>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Input
                    id="settings-low-stock-threshold"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    className="w-40"
                    aria-invalid={Boolean(errors.lowStock)}
                    {...register('lowStock')}
                  />
                  <span className="text-xs text-muted-foreground">
                    {t('thresholdUnit')}
                  </span>
                </div>
                {errors.lowStock ? (
                  <p className="mt-1 text-xs font-medium text-destructive">{errors.lowStock.message}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-foreground">{t('thresholdHint')}</p>
                )}
              </div>

              <div className="flex justify-end border-t border-border pt-4">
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
