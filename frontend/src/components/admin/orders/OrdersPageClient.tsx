'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ShoppingCart } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAdminOrdersQuery } from '@/hooks/admin/useAdminOrdersQuery';
import { OrderFiltersBar, type OrderFilterValues } from './OrderFiltersBar';
import { OrderTable } from './OrderTable';
import { OrderPagination } from './OrderPagination';
import type { AdminOrderListParams, AdminPaymentMethod, OrderStatus } from '@/types/admin/orders';

const PAGE_SIZE = 20;

function readParams(searchParams: URLSearchParams): AdminOrderListParams {
  const page = Number(searchParams.get('page') ?? '1');
  return {
    page: Number.isFinite(page) && page >= 1 ? page : 1,
    limit: PAGE_SIZE,
    status: (searchParams.get('status') as OrderStatus | null) ?? undefined,
    paymentMethod: (searchParams.get('paymentMethod') as AdminPaymentMethod | null) ?? undefined,
    from: searchParams.get('from') ?? undefined,
    to: searchParams.get('to') ?? undefined,
    q: searchParams.get('q') ?? undefined,
  };
}

export function OrdersPageClient() {
  const t = useTranslations('admin.orders.list');
  const tOrders = useTranslations('admin.orders');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params = useMemo(() => readParams(searchParams), [searchParams]);
  const { data, isLoading } = useAdminOrdersQuery(params);

  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') ?? '');

  const apply = useCallback(
    (patch: Partial<OrderFilterValues> | { page: number }, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === null || value === '') {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      if (resetPage) next.delete('page');
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [pathname, router, searchParams],
  );

  // Debounced free-text search; the URL is the single source for the request.
  useEffect(() => {
    const id = setTimeout(() => {
      if (searchInput !== (searchParams.get('q') ?? '')) {
        apply({ q: searchInput });
      }
    }, 400);
    return () => clearTimeout(id);
  }, [searchInput, searchParams, apply]);

  const values: OrderFilterValues = {
    q: searchInput,
    status: params.status ?? '',
    paymentMethod: params.paymentMethod ?? '',
    from: params.from ?? '',
    to: params.to ?? '',
  };

  const showClear =
    Boolean(values.q || values.status || values.paymentMethod || values.from || values.to);

  const clearFilters = () => {
    setSearchInput('');
    router.replace(pathname);
  };

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  return (
    <div className="pb-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold text-foreground">{tOrders('title')}</h1>
        <p className="text-xs text-muted-foreground">{tOrders('subtitle')}</p>
      </div>

      <div className="mt-4">
        <OrderFiltersBar
          values={values}
          onChange={(patch) => {
            if (patch.q !== undefined) setSearchInput(patch.q);
            else apply(patch);
          }}
          onClear={clearFilters}
          showClear={showClear}
        />
      </div>

      <Card className="mt-4 border-border bg-card shadow-xs">
        <CardContent className="p-4">
          {!isLoading && orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <ShoppingCart className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{t('emptyTitle')}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{t('emptyHint')}</p>
              </div>
              {showClear && (
                <Button size="sm" variant="outline" onClick={clearFilters}>
                  {t('clearFilters')}
                </Button>
              )}
            </div>
          ) : (
            <>
              <OrderTable orders={orders} isLoading={isLoading} />
              {pagination && (
                <OrderPagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(page) => apply({ page }, false)}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
