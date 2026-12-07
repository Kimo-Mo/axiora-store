'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2, Workflow } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAdminUpdateOrderStatusMutation } from '@/hooks/admin/useAdminOrderMutations';
import type { AdminOrderDto, OrderStatus } from '@/types/admin/orders';

interface OrderStatusUpdateProps {
  order: AdminOrderDto;
}

/**
 * Status control driven exclusively by the server's `allowedNextStatuses`
 * (FR-016..FR-019). A terminal order gets no control at all.
 */
export function OrderStatusUpdate({ order }: OrderStatusUpdateProps) {
  const t = useTranslations('admin.orders.status');
  const tStatus = useTranslations('orders.status');
  const mutation = useAdminUpdateOrderStatusMutation(order.orderNumber);

  const options = order.allowedNextStatuses;
  // Derived, not synced in an effect: a selection that is no longer legal
  // falls back to the server's first allowed target.
  const [selection, setSelection] = useState<OrderStatus | null>(null);
  const [note, setNote] = useState('');
  const target: OrderStatus | '' =
    (selection && options.includes(selection) ? selection : options[0]) ?? '';

  if (options.length === 0) return null;

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Workflow className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground">{t('title')}</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{t('hint')}</p>

      <div className="mt-3 space-y-3">
        <div>
          <Label htmlFor="next-status" className="text-xs text-muted-foreground">
            {t('targetLabel')}
          </Label>
          <Select value={target} onValueChange={(value) => setSelection(value as OrderStatus)}>
            <SelectTrigger id="next-status" className="mt-1 w-full">
              <SelectValue placeholder={t('targetPlaceholder')} />
            </SelectTrigger>
            <SelectContent>
              {options.map((status) => (
                <SelectItem key={status} value={status}>
                  {tStatus(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="status-note" className="text-xs text-muted-foreground">
            {t('noteLabel')}
          </Label>
          <Textarea
            id="status-note"
            className="mt-1 min-h-16"
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t('notePlaceholder')}
          />
        </div>

        <Button
          type="button"
          className="w-full"
          disabled={!target || mutation.isPending}
          onClick={() =>
            target &&
            mutation.mutate(
              { status: target, ...(note.trim() ? { note: note.trim() } : {}) },
              {
                onSuccess: () => {
                  setSelection(null);
                  setNote('');
                },
              },
            )
          }
        >
          {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {target ? t('moveTo', { status: tStatus(target) }) : t('confirm')}
        </Button>
      </div>
    </section>
  );
}
