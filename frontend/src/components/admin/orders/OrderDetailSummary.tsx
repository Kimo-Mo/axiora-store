import { useTranslations } from 'next-intl';
import { Separator } from '@/components/ui/separator';
import { OrderStatusBadge } from './OrderStatusBadge';
import type { AdminOrderDto } from '@/types/admin/orders';

interface OrderDetailSummaryProps {
  order: AdminOrderDto;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}

/**
 * The stored order record rendered verbatim: customer contact, delivery
 * address snapshot and the money breakdown exactly as charged (FR-009..FR-011,
 * SC-008). Nothing on this screen is recalculated.
 */
export function OrderDetailSummary({ order }: OrderDetailSummaryProps) {
  const t = useTranslations('admin.orders.detail');
  const tPayment = useTranslations('admin.orders.paymentMethod');
  const tGov = useTranslations('checkout.governorates');
  const address = order.shippingAddressSnapshot;
  const money = (value: string) => `${order.currency} ${value}`;
  const governorate = tGov.has(address.governorate)
    ? tGov(address.governorate)
    : address.governorate;

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="text-xs text-muted-foreground">{t('orderNumber')}</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-foreground">
            {order.orderNumber}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{t('placedAt')}</div>
          <div className="mt-0.5 text-sm text-foreground">
            {new Date(order.createdAt).toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{t('statusLabel')}</div>
          <div className="mt-1">
            <OrderStatusBadge status={order.status} />
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">{t('paymentMethod')}</div>
          <div className="mt-0.5 text-sm text-foreground">
            {tPayment(order.paymentMethod)}
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{t('customerTitle')}</h3>
          <div className="mt-2 space-y-1 text-sm">
            <div className="font-medium text-foreground">{order.customer.fullName}</div>
            <div className="text-muted-foreground">{order.customer.email}</div>
            <div className="text-muted-foreground" dir="ltr">
              {order.customerPhoneSnapshot}
            </div>
            <div className="text-xs text-muted-foreground">
              {order.customer.phoneVerified ? t('phoneVerified') : t('phoneNotVerified')}
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground">{t('addressTitle')}</h3>
          <div className="mt-2 space-y-0.5 text-sm text-foreground">
            <div className="font-medium">{address.fullName}</div>
            <div dir="ltr">{address.phone}</div>
            <div>
              {address.street}
              {address.building ? `, ${address.building}` : ''}
              {address.floor ? `, ${t('floor')} ${address.floor}` : ''}
              {address.apartment ? `, ${t('apartment')} ${address.apartment}` : ''}
            </div>
            <div className="text-muted-foreground">
              {address.area ? `${address.area}, ` : ''}
              {address.city}, {governorate}
            </div>
            {address.landmark && (
              <div className="text-xs text-muted-foreground">
                {t('landmark')}: {address.landmark}
              </div>
            )}
            {typeof address.estimatedDeliveryDays === 'number' && (
              <div className="text-xs text-muted-foreground">
                {t('estimatedDelivery', { days: address.estimatedDeliveryDays })}
              </div>
            )}
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      <div>
        <h3 className="text-sm font-semibold text-foreground">{t('moneyTitle')}</h3>
        <div className="mt-2 space-y-1.5">
          <Row label={t('subtotal')} value={money(order.subtotal)} />
          {Number(order.discountTotal) > 0 && (
            <Row label={t('discount')} value={`- ${money(order.discountTotal)}`} />
          )}
          <Row label={t('shippingFee')} value={money(order.shippingFee)} />
          {Number(order.codFee) > 0 && <Row label={t('codFee')} value={money(order.codFee)} />}
          <Separator className="my-2" />
          <Row label={t('total')} value={money(order.total)} />
        </div>
      </div>

      {order.notes && (
        <>
          <Separator className="my-4" />
          <div>
            <h3 className="text-sm font-semibold text-foreground">{t('notesTitle')}</h3>
            <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{order.notes}</p>
          </div>
        </>
      )}
    </section>
  );
}
