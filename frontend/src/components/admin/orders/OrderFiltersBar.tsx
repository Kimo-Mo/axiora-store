'use client';

import { useTranslations } from 'next-intl';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AdminPaymentMethod, OrderStatus } from '@/types/admin/orders';

const STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'FAILED',
  'RETURNED',
];

export interface OrderFilterValues {
  q: string;
  status: string;
  paymentMethod: string;
  from: string;
  to: string;
}

interface OrderFiltersBarProps {
  values: OrderFilterValues;
  onChange: (patch: Partial<OrderFilterValues>) => void;
  onClear: () => void;
  showClear: boolean;
}

/**
 * Composable filters bound to the URL by the parent client island, so paging
 * and navigation preserve the active filter set (FR-008).
 */
export function OrderFiltersBar({ values, onChange, onClear, showClear }: OrderFiltersBarProps) {
  const t = useTranslations('admin.orders.list');
  const tStatus = useTranslations('orders.status');

  return (
    <div className="grid gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div className="sm:col-span-2 lg:col-span-1">
        <Label htmlFor="order-search" className="text-xs text-muted-foreground">
          {t('searchLabel')}
        </Label>
        <div className="relative mt-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="order-search"
            value={values.q}
            onChange={(event) => onChange({ q: event.target.value })}
            placeholder={t('searchPlaceholder')}
            className="ps-9"
          />
        </div>
      </div>

      <div>
        <Label className="text-xs text-muted-foreground">{t('statusLabel')}</Label>
        <Select
          value={values.status || 'ALL'}
          onValueChange={(value) => onChange({ status: value === 'ALL' ? '' : value })}
        >
          <SelectTrigger className="mt-1 w-full">
            <SelectValue placeholder={t('allStatuses')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t('allStatuses')}</SelectItem>
            {STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {tStatus(status)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-muted-foreground">{t('paymentMethodLabel')}</Label>
        <Select
          value={values.paymentMethod || 'ALL'}
          onValueChange={(value) => onChange({ paymentMethod: value === 'ALL' ? '' : value })}
        >
          <SelectTrigger className="mt-1 w-full">
            <SelectValue placeholder={t('allPaymentMethods')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">{t('allPaymentMethods')}</SelectItem>
            {(['COD', 'ONLINE'] as AdminPaymentMethod[]).map((method) => (
              <SelectItem key={method} value={method}>
                {t(`paymentMethods.${method}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="order-from" className="text-xs text-muted-foreground">
          {t('fromLabel')}
        </Label>
        <Input
          id="order-from"
          type="date"
          className="mt-1"
          value={values.from}
          max={values.to || undefined}
          onChange={(event) => onChange({ from: event.target.value })}
        />
      </div>

      <div>
        <Label htmlFor="order-to" className="text-xs text-muted-foreground">
          {t('toLabel')}
        </Label>
        <div className="mt-1 flex gap-2">
          <Input
            id="order-to"
            type="date"
            value={values.to}
            min={values.from || undefined}
            onChange={(event) => onChange({ to: event.target.value })}
          />
          {showClear && (
            <Button type="button" variant="ghost" size="icon" onClick={onClear} title={t('clearFilters')}>
              <X className="h-4 w-4" />
              <span className="sr-only">{t('clearFilters')}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
