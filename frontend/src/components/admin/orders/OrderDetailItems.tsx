import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import type { AdminOrderItemDto } from '@/types/admin/orders';

interface OrderDetailItemsProps {
  items: AdminOrderItemDto[];
  currency: string;
}

/** Stored line snapshots only — never re-derived from the current catalog. */
export function OrderDetailItems({ items, currency }: OrderDetailItemsProps) {
  const t = useTranslations('admin.orders.detail');
  const tCommon = useTranslations('admin.orders.detail.itemsTable');
  const locale = useLocale();

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">{t('itemsTitle')}</h2>
      <div className="mt-3 space-y-2">
        {items.map((item) => {
          const attributes = Object.entries(item.variantSnapshot?.attributes ?? {});
          return (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3"
            >
              <div className="flex min-w-0 items-start gap-3">
                {item.imageSnapshot ? (
                  <Image
                    src={item.imageSnapshot}
                    alt={item.productNameSnapshot}
                    width={48}
                    height={48}
                    className="h-12 w-12 shrink-0 rounded-md object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 shrink-0 rounded-md bg-muted" />
                )}
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-foreground">
                    {item.productNameSnapshot}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-muted-foreground" dir="ltr">
                    {tCommon('sku')}: {item.skuSnapshot}
                  </div>
                  {attributes.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {attributes.map(([slug, value]) => (
                        <span
                          key={slug}
                          className="rounded-full bg-background px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {locale === 'ar'
                            ? value.nameAr || value.nameEn
                            : value.nameEn || value.nameAr}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-end">
                <div className="text-sm font-semibold text-foreground">
                  {currency} {item.lineTotal}
                </div>
                <div className="text-xs text-muted-foreground">
                  {tCommon('quantity')}: {item.quantity} × {currency} {item.unitPrice}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
