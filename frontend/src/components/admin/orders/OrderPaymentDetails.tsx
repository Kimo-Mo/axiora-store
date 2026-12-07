import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { AdminOrderDto } from '@/types/admin/orders';

interface OrderPaymentDetailsProps {
  order: AdminOrderDto;
}

/**
 * Payment state and provider attempts. Only display-safe fields are rendered —
 * no credential, key or secret ever appears here (FR-012, FR-042).
 */
export function OrderPaymentDetails({ order }: OrderPaymentDetailsProps) {
  const t = useTranslations('admin.orders.detail');
  const tPaymentStatus = useTranslations('orders.paymentStatus');
  const tPayment = useTranslations('admin.orders.paymentMethod');
  const tTx = useTranslations('admin.orders.detail.transactionStatus');

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{t('paymentTitle')}</h2>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <div className="text-xs text-muted-foreground">{t('paymentMethod')}</div>
          <div className="mt-0.5 text-sm text-foreground">{tPayment(order.paymentMethod)}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{t('paymentStatus')}</div>
          <div className="mt-0.5 text-sm text-foreground">
            {tPaymentStatus(order.paymentStatus)}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{t('refundOwed')}</div>
          <div className="mt-0.5 text-sm text-foreground">
            {order.payments.refundOwed ? t('refundOwedYes') : t('refundOwedNo')}
          </div>
        </div>
      </div>

      <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t('transactionsTitle')}
      </h3>
      {order.transactions.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t('noTransactions')}</p>
      ) : (
        <div className="mt-2 space-y-2">
          {order.transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-3 text-sm"
            >
              <div>
                <div className="font-medium text-foreground" dir="ltr">
                  {transaction.provider}
                  {transaction.providerTransactionId
                    ? ` · ${transaction.providerTransactionId}`
                    : ''}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(transaction.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-xs">
                  {tTx(transaction.status)}
                </Badge>
                <span className="font-semibold text-foreground">
                  {transaction.currency} {transaction.amount}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
