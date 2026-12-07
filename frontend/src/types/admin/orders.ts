/**
 * Admin order DTOs — mirror `backend/src/modules/orders/orders.types.ts`
 * (admin-orders-api.md). Money values are strings on the wire; the storefront
 * quote types keep numbers and are separate.
 */

import type { ShippingAddressSnapshot } from '@/types/order';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'FAILED'
  | 'RETURNED';

export type OrderPaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type AdminPaymentMethod = 'COD' | 'ONLINE';
export type PaymentTransactionStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export interface AdminOrderCustomerSummary {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
}

export interface AdminOrderCustomerDetail extends AdminOrderCustomerSummary {
  phoneVerified: boolean;
}

export interface AdminOrderItemDto {
  id: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  variantSnapshot: {
    variantId: string;
    nameAr: string;
    nameEn: string;
    sku: string;
    attributes: Record<string, { nameAr: string; nameEn: string }>;
  };
  unitPrice: string;
  quantity: number;
  lineTotal: string;
  imageSnapshot: string | null;
}

export interface AdminPaymentTransactionDto {
  id: string;
  provider: string;
  providerTransactionId: string | null;
  amount: string;
  currency: string;
  status: PaymentTransactionStatus;
  createdAt: string;
  metadata: Record<string, unknown> | null;
}

export interface AdminCodVerificationDto {
  deliveryPhone: string;
  accountPhone: string | null;
  accountPhoneVerified: boolean;
  verifiedMismatch: boolean;
}

export interface AdminOrderListItemDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: AdminPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  total: string;
  currency: string;
  itemCount: number;
  createdAt: string;
  customer: AdminOrderCustomerSummary;
}

export interface AdminOrderPaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminOrderListResultDto {
  orders: AdminOrderListItemDto[];
  pagination: AdminOrderPaginationDto;
}

export interface AdminOrderStatusHistoryDto {
  id: string;
  status: OrderStatus;
  actor: 'CUSTOMER' | 'ADMIN' | 'SYSTEM';
  note: string | null;
  createdAt: string;
}

/** Full admin detail — stored values only, never recalculated. */
export interface AdminOrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: AdminPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  subtotal: string;
  discountTotal: string;
  shippingFee: string;
  codFee: string;
  total: string;
  currency: string;
  shippingAddressSnapshot: ShippingAddressSnapshot;
  customerPhoneSnapshot: string;
  notes: string | null;
  estimatedDeliveryDays: number | null;
  items: AdminOrderItemDto[];
  statusHistory: AdminOrderStatusHistoryDto[];
  createdAt: string;
  transactions: AdminPaymentTransactionDto[];
  customer: AdminOrderCustomerDetail;
  codVerification: AdminCodVerificationDto;
  allowedNextStatuses: OrderStatus[];
  allowedCancel: boolean;
  payments: {
    method: AdminPaymentMethod;
    status: OrderPaymentStatus;
    refundOwed: boolean;
  };
}

export interface AdminCancelResultDto {
  order: AdminOrderDto;
  refundRecorded: boolean;
  refundNotice: 'REFUND_OUTSIDE_STORE' | null;
}

/** Query parameters accepted by `GET /api/v1/admin/orders`. */
export interface AdminOrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentMethod?: AdminPaymentMethod;
  from?: string;
  to?: string;
  q?: string;
  userId?: string;
}

export interface AdminStatusChangePayload {
  status: OrderStatus;
  note?: string;
}
