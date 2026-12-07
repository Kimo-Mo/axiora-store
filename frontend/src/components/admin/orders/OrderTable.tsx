'use client';

import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { formatMoney } from '@/lib/utils';
import { OrderStatusBadge } from './OrderStatusBadge';
import type { AdminOrderListItemDto } from '@/types/admin/orders';

interface OrderTableProps {
  orders: AdminOrderListItemDto[];
  isLoading: boolean;
}

export function OrderTable({ orders, isLoading }: OrderTableProps) {
  const t = useTranslations('admin.orders.list');
  const tPaymentStatus = useTranslations('orders.paymentStatus');
  const locale = useLocale();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('columns.orderNumber')}</TableHead>
            <TableHead>{t('columns.date')}</TableHead>
            <TableHead>{t('columns.customer')}</TableHead>
            <TableHead>{t('columns.status')}</TableHead>
            <TableHead>{t('columns.paymentMethod')}</TableHead>
            <TableHead>{t('columns.paymentStatus')}</TableHead>
            <TableHead className="text-end">{t('columns.total')}</TableHead>
            <TableHead className="text-end">{t('columns.items')}</TableHead>
            <TableHead className="text-end">{t('columns.actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs font-semibold">{order.orderNumber}</TableCell>
              <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-EG')}
              </TableCell>
              <TableCell>
                <div className="text-sm font-medium text-foreground">{order.customer.fullName}</div>
                {order.customer.phone && (
                  <div className="text-xs text-muted-foreground" dir="ltr">
                    {order.customer.phone}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <OrderStatusBadge status={order.status} />
              </TableCell>
              <TableCell className="text-sm">
                {t(`paymentMethods.${order.paymentMethod}`)}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {tPaymentStatus(order.paymentStatus)}
              </TableCell>
              <TableCell className="text-end font-semibold whitespace-nowrap">
                {order.currency} {formatMoney(Number(order.total), locale)}
              </TableCell>
              <TableCell className="text-end text-sm">{order.itemCount}</TableCell>
              <TableCell className="text-end">
                <Button asChild variant="ghost" size="icon">
                  <Link href={`/dashboard/orders/${encodeURIComponent(order.orderNumber)}`}>
                    <Eye className="h-4 w-4" />
                    <span className="sr-only">{t('viewDetails')}</span>
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
