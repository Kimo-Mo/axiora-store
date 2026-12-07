'use client';

import { useTranslations } from 'next-intl';
import { OrderStatusBadge } from './OrderStatusBadge';
import type { AdminOrderStatusHistoryDto } from '@/types/admin/orders';

interface OrderTimelineProps {
  entries: AdminOrderStatusHistoryDto[];
}

/** Append-only status history, oldest first (FR-015). */
export function OrderTimeline({ entries }: OrderTimelineProps) {
  const t = useTranslations('admin.orders.detail');
  const tActor = useTranslations('orders.history.actor');

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{t('timelineTitle')}</h2>

      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{t('timelineEmpty')}</p>
      ) : (
        <ol className="mt-3 space-y-4 border-s border-border ps-4">
          {entries.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute -start-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary" />
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={entry.status} />
                <span className="text-xs text-muted-foreground">{tActor(entry.actor)}</span>
              </div>
              {entry.note && (
                <p className="mt-1 whitespace-pre-line text-xs text-muted-foreground">{entry.note}</p>
              )}
              <time className="mt-1 block text-[11px] text-muted-foreground">
                {new Date(entry.createdAt).toLocaleString()}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
