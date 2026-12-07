import { OrdersPageClient } from '@/components/admin/orders/OrdersPageClient';

/** Server shell; the interactive list is a client island (D-11). */
export default function AdminOrdersPage() {
  return <OrdersPageClient />;
}
