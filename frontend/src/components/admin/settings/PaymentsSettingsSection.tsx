'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { CreditCard, Loader2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUpdateSettingMutation } from '@/hooks/admin/useSettingsMutations';
import { isValidMoneyInput } from '@/lib/admin/settingValidation';
import type { PaymentStatusDto } from '@/types/admin/settings';

interface PaymentsSettingsSectionProps {
  codFeeValue: number | null;
  paymentStatus: PaymentStatusDto;
}

const PAYMENT_METHODS = ['COD', 'ONLINE'] as const;

/**
 * Payments section: the COD fee is editable; payment-method availability and
 * gateway readiness are derived by the backend and rendered read-only —
 * nothing here ever displays a credential value.
 */
export function PaymentsSettingsSection({ codFeeValue, paymentStatus }: PaymentsSettingsSectionProps) {
  const t = useTranslations('admin.settings.payments');
  const mutation = useUpdateSettingMutation();

  const schema = useMemo(
    () =>
      z.object({
        codFee: z
          .string()
          .trim()
          .min(1, t('codFeeRequired'))
          .refine(isValidMoneyInput, t('codFeeInvalid')),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<{ codFee: string }>({
    defaultValues: { codFee: codFeeValue == null ? '' : String(codFeeValue) },
    resolver: zodResolver(schema),
    mode: 'onChange',
  });

  const onSubmit = (values: { codFee: string }) => {
    const codFee = Number(values.codFee);
    mutation.mutate(
      { key: 'COD_FEE', payload: { value: codFee } },
      { onSuccess: () => reset({ codFee: String(codFee) }) },
    );
  };

  const enabledMethods = new Set(paymentStatus.enabledPaymentMethods);

  return (
    <Card className="border-border bg-card shadow-xs">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2 text-primary">
            <CreditCard className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-foreground">{t('title')}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('description')}</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="settings-cod-fee" className="text-xs text-muted-foreground">
                  {t('codFeeLabel')}
                </Label>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Input
                    id="settings-cod-fee"
                    type="number"
                    min={0}
                    step={0.01}
                    inputMode="decimal"
                    className="w-40"
                    aria-invalid={Boolean(errors.codFee)}
                    {...register('codFee')}
                  />
                  <span className="text-xs text-muted-foreground">EGP</span>
                </div>
                {errors.codFee ? (
                  <p className="mt-1 text-xs font-medium text-destructive">{errors.codFee.message}</p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted-foreground">{t('codFeeHint')}</p>
                )}
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">{t('methodsTitle')}</h3>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{t('methodsHint')}</p>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {PAYMENT_METHODS.map((method) => {
                    const enabled = enabledMethods.has(method);
                    return (
                      <div
                        key={method}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 p-3">
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-foreground">
                            {t(`methods.${method}.name`)}
                          </span>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {t(`methods.${method}.hint`)}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={
                            enabled
                              ? 'border-success/40 bg-success/10 text-success text-[11px]'
                              : 'text-muted-foreground text-[11px]'
                          }>
                          {enabled ? t('enabledBadge') : t('disabledBadge')}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-muted-foreground">{t('gatewayTitle')}</span>
                  <Badge
                    variant="outline"
                    className={
                      paymentStatus.onlineGatewayStatus
                        ? 'border-success/40 bg-success/10 text-success text-[11px]'
                        : 'border-warning/40 bg-warning/10 text-warning text-[11px]'
                    }>
                    {paymentStatus.onlineGatewayStatus ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <ShieldAlert className="h-3 w-3" />
                    )}
                    {paymentStatus.onlineGatewayStatus
                      ? t('gatewayConfigured')
                      : t('gatewayNotConfigured')}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">{t('gatewayHint')}</p>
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
