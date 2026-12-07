'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Ban, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAdminCancelOrderMutation } from '@/hooks/admin/useAdminOrderMutations';

interface CancelOrderDialogProps {
  orderNumber: string;
}

/**
 * Explicit admin cancellation (FR-025..FR-028): confirmation plus an optional
 * reason. Reserved stock is released atomically by the server; a paid ONLINE
 * order records a refund-owed marker and the toast says the money is returned
 * outside the store.
 */
export function CancelOrderDialog({ orderNumber }: CancelOrderDialogProps) {
  const t = useTranslations('admin.orders.cancel');
  const mutation = useAdminCancelOrderMutation(orderNumber);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');

  const confirm = () => {
    mutation.mutate(reason.trim() || undefined, {
      onSuccess: () => {
        setOpen(false);
        setReason('');
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" className="w-full">
          <Ban className="h-4 w-4" />
          {t('title')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-foreground">
            {t('warning')}
          </div>
          <div>
            <Label htmlFor="cancel-reason" className="text-xs text-muted-foreground">
              {t('reasonLabel')}
            </Label>
            <Textarea
              id="cancel-reason"
              className="mt-1 min-h-20"
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t('reasonPlaceholder')}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            {t('keep')}
          </Button>
          <Button type="button" variant="destructive" disabled={mutation.isPending} onClick={confirm}>
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
