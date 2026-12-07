'use client';

import { useTranslations } from 'next-intl';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { AdminOrderDto } from '@/types/admin/orders';

interface CodVerificationBlockProps {
  order: AdminOrderDto;
}

/**
 * Live COD verification comparison (FR-014, D-8): the captured delivery phone
 * versus the customer's current account phone/verification state. Nothing here
 * is stored on the order, so a later phone change is reflected immediately.
 */
export function CodVerificationBlock({ order }: CodVerificationBlockProps) {
  const t = useTranslations('admin.orders.detail');

  if (order.paymentMethod !== 'COD') return null;

  const { codVerification } = order;

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{t('codTitle')}</h2>
      <p className="mt-1 text-xs text-muted-foreground">{t('codHint')}</p>

      {codVerification.verifiedMismatch && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <div>
            <div className="font-medium text-foreground">{t('codMismatchTitle')}</div>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('codMismatchHint')}</p>
          </div>
        </div>
      )}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <div className="text-xs text-muted-foreground">{t('deliveryPhone')}</div>
          <div className="mt-0.5 font-mono text-sm text-foreground" dir="ltr">
            {codVerification.deliveryPhone}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{t('accountPhone')}</div>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="font-mono text-sm text-foreground" dir="ltr">
              {codVerification.accountPhone ?? t('noAccountPhone')}
            </span>
            {codVerification.accountPhone && (
              <Badge
                variant="outline"
                className={
                  codVerification.accountPhoneVerified
                    ? 'border-success/40 bg-success/10 text-success text-[11px]'
                    : 'border-border bg-muted text-muted-foreground text-[11px]'
                }
              >
                {codVerification.accountPhoneVerified ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : (
                  <ShieldAlert className="h-3 w-3" />
                )}
                {codVerification.accountPhoneVerified
                  ? t('accountVerified')
                  : t('accountNotVerified')}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
