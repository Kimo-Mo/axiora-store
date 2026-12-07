'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { OrderStatus } from '@/types/admin/orders';

/**
 * One status vocabulary across the admin and the storefront: the labels come
 * from `orders.status.*`, the same keys the customer order pages use (FR-058).
 */
const STATUS_CLASSES: Record<OrderStatus, string> = {
  PENDING: 'bg-warning/20 text-warning hover:bg-warning/30 border-none font-medium',
  CONFIRMED: 'bg-sky-500/20 text-sky-600 hover:bg-sky-500/30 border-none font-medium',
  PROCESSING: 'bg-blue-500/20 text-blue-600 hover:bg-blue-500/30 border-none font-medium',
  SHIPPED: 'bg-indigo-500/20 text-indigo-600 hover:bg-indigo-500/30 border-none font-medium',
  DELIVERED: 'bg-success/20 text-success hover:bg-success/30 border-none font-medium',
  CANCELLED: 'bg-muted/60 text-muted-foreground hover:bg-muted border-none font-medium',
  FAILED: 'bg-destructive/20 text-destructive hover:bg-destructive/30 border-none font-medium',
  RETURNED: 'bg-orange-500/20 text-orange-600 hover:bg-orange-500/30 border-none font-medium',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations('orders.status');
  return (
    <Badge className={STATUS_CLASSES[status] ?? STATUS_CLASSES.CANCELLED}>
      {t(status)}
    </Badge>
  );
}
