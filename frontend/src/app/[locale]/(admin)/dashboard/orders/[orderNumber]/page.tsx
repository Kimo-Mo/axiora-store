import { OrderDetailClient } from '@/components/admin/orders/OrderDetailClient';

/** Server shell; the interactive detail is a client island (D-11). */
export default function AdminOrderDetailPage() {
  return <OrderDetailClient />;
}
