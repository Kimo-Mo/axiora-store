'use client';

import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrderPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/** Page controls; the parent keeps every filter in the URL (FR-008, SC-014). */
export function OrderPagination({ page, totalPages, onPageChange }: OrderPaginationProps) {
  const t = useTranslations('admin.orders.list.pagination');

  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
        {t('previous')}
      </Button>

      <span className="text-xs text-muted-foreground">
        {t('page', { page, totalPages })}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {t('next')}
        <ChevronRight className="h-4 w-4 rtl:rotate-180" />
      </Button>
    </div>
  );
}
