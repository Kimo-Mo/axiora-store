'use client';

import { Link } from '@/i18n/navigation';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminOrderDetailQuery } from '@/hooks/admin/useAdminOrderDetailQuery';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderDetailSummary } from './OrderDetailSummary';
import { OrderDetailItems } from './OrderDetailItems';
import { OrderPaymentDetails } from './OrderPaymentDetails';
import { CodVerificationBlock } from './CodVerificationBlock';
import { OrderTimeline } from './OrderTimeline';
import { OrderStatusUpdate } from './OrderStatusUpdate';
import { CancelOrderDialog } from './CancelOrderDialog';

export function OrderDetailClient() {
  const t = useTranslations('admin.orders.detail');
  const params = useParams<{ orderNumber: string | string[] }>();
  const orderNumber = Array.isArray(params.orderNumber)
    ? (params.orderNumber[0] ?? '')
    : (params.orderNumber ?? '');
  const { data: order, isLoading, isError } = useAdminOrderDetailQuery(orderNumber);

  const backLink = (
    <Link
      href="/dashboard/orders"
      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
      {t('backToOrders')}
    </Link>
  );

  if (isLoading) {
    return (
      <div className="space-y-4 pb-12">
        {backLink}
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="space-y-3 pb-12">
        {backLink}
        <div className="rounded-lg border border-border bg-card p-10 text-center">
          <h1 className="text-base font-semibold text-foreground">{t('notFoundTitle')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('notFoundHint')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-12">
      <div>
        {backLink}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-mono text-xl font-bold text-foreground">{order.orderNumber}</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('title')}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <OrderDetailSummary order={order} />
          <OrderDetailItems items={order.items} currency={order.currency} />
          <OrderPaymentDetails order={order} />
          <CodVerificationBlock order={order} />
        </div>

        <div className="space-y-4">
          <OrderStatusUpdate order={order} />
          {order.allowedCancel && <CancelOrderDialog orderNumber={order.orderNumber} />}
          <OrderTimeline entries={order.statusHistory} />
        </div>
      </div>
    </div>
  );
}
