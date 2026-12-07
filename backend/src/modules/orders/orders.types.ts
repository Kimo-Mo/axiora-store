/**
 * Order domain DTOs (data-model.md §6, contracts/checkout-api.md §4).
 *
 * All monetary values are `number` (2-decimal) — Prisma `Decimal` is converted
 * at the hydration boundary (research.md D-10). Keep in sync with
 * `frontend/src/types/order.ts` and `frontend/src/types/checkout.ts`.
 */

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "FAILED"
  | "RETURNED";

/** Widen this and mirror `StorePaymentMethod` in `frontend/src/types/payment.ts`. */
export type PaymentMethod = "COD" | "ONLINE";

export interface VariantSnapshotAttributes {
  nameAr: string;
  nameEn: string;
}

/** Bilingual purchase-time snapshot of one purchased variant. */
export interface VariantSnapshot {
  variantId: string;
  nameAr: string;
  nameEn: string;
  sku: string;
  attributes: Record<string, VariantSnapshotAttributes>;
}

/** Immutable flattened copy of the shipping address at purchase time (§3.1). */
export interface ShippingAddressSnapshot {
  label: string | null;
  fullName: string;
  phone: string;
  governorate: string;
  city: string;
  area: string | null;
  street: string;
  building: string | null;
  floor: string | null;
  apartment: string | null;
  landmark: string | null;
  notes: string | null;
  estimatedDeliveryDays: number;
}

export interface OrderItemDto {
  id: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  variantSnapshot: VariantSnapshot;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageSnapshot: string | null;
}

/** Who caused a status change — audited on every history row. */
export type OrderHistoryActor = "CUSTOMER" | "ADMIN" | "SYSTEM";

export interface OrderStatusHistoryDto {
  id: string;
  status: OrderStatus;
  actor: OrderHistoryActor;
  note: string | null;
  createdAt: string;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  codFee: number;
  total: number;
  currency: string;
  shippingAddressSnapshot: ShippingAddressSnapshot;
  customerPhoneSnapshot: string;
  notes: string | null;
  /** Hydrated from the address snapshot for the confirmation UI. */
  estimatedDeliveryDays: number | null;
  items: OrderItemDto[];
  statusHistory: OrderStatusHistoryDto[];
  createdAt: string;
}

/** Summary projection for the paginated customer order list. */
export interface OrderSummaryDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  total: number;
  currency: string;
  itemCount: number;
  createdAt: string;
}

export interface OrderPaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrderListResultDto {
  orders: OrderSummaryDto[];
  pagination: OrderPaginationDto;
}

/** Customer identity block attached to admin order views. */
export interface OrderCustomerSummary {
  id: string;
  fullName: string;
  email: string;
}

/** Customer identity on an admin list row (phone is admin-only, FR-001). */
export interface AdminOrderCustomerSummary extends OrderCustomerSummary {
  phone: string | null;
}

/** Customer identity plus verification state on the admin detail (FR-014). */
export interface AdminOrderCustomerDetail extends AdminOrderCustomerSummary {
  phoneVerified: boolean;
}

/** Admin list projection (admin-orders-api.md §1). Money crosses the wire as strings. */
export interface AdminOrderListItemDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  total: string;
  currency: string;
  itemCount: number;
  createdAt: string;
  customer: AdminOrderCustomerSummary;
}

export interface AdminOrderListResultDto {
  orders: AdminOrderListItemDto[];
  pagination: OrderPaginationDto;
}

/** One line item on the admin detail (stored snapshot, money as strings). */
export interface AdminOrderItemDto {
  id: string;
  productNameSnapshot: string;
  skuSnapshot: string;
  variantSnapshot: VariantSnapshot;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
  imageSnapshot: string | null;
}

/** One payment attempt (admin-orders-api.md §2, FR-012). */
export interface AdminPaymentTransactionDto {
  id: string;
  provider: string;
  providerTransactionId: string | null;
  amount: string;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  createdAt: string;
  metadata: Record<string, unknown> | null;
}

/** Live COD verification comparison — computed at hydration, never persisted. */
export interface AdminCodVerificationDto {
  deliveryPhone: string;
  accountPhone: string | null;
  accountPhoneVerified: boolean;
  verifiedMismatch: boolean;
}

/**
 * Full admin order detail (admin-orders-api.md §2). The money breakdown and
 * line totals are the **stored** values, serialized as strings; nothing is
 * recalculated from current fees or zones (FR-010, SC-008).
 */
export interface AdminOrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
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
  statusHistory: OrderStatusHistoryDto[];
  createdAt: string;
  transactions: AdminPaymentTransactionDto[];
  customer: AdminOrderCustomerDetail;
  codVerification: AdminCodVerificationDto;
  /** Legal targets per the transition matrix; empty for terminal states. */
  allowedNextStatuses: OrderStatus[];
  /** True only when the admin-cancel edge exists for the current status. */
  allowedCancel: boolean;
  payments: {
    method: PaymentMethod;
    status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
    refundOwed: boolean;
  };
}

/** Result of `POST /api/v1/admin/orders/:orderNumber/cancel` (FR-028). */
export interface AdminCancelResultDto {
  order: AdminOrderDto;
  refundRecorded: boolean;
  refundNotice: "REFUND_OUTSIDE_STORE" | null;
}

export interface UnavailableItemDto {
  variantId: string;
  productNameAr: string;
  productNameEn: string;
}

/** Server-computed pre-order totals (research.md D-4/D-1). */
export interface CheckoutQuoteDto {
  subtotal: number;
  shippingFee: number;
  codFee: number;
  discountTotal: number;
  total: number;
  currency: string;
  estimatedDays: number | null;
  isOrderable: boolean;
  unavailableItems: UnavailableItemDto[];
  /**
   * Display metadata for the free-delivery rule. The charge decision was
   * already applied to `shippingFee`/`total` above; the client never recomputes
   * it (FR-040, FR-056).
   */
  freeDelivery: { active: boolean; threshold: string | null };
}

export interface NewAddressInput {
  label?: string | null;
  fullName: string;
  phone: string;
  governorate: string;
  city: string;
  area?: string | null;
  street: string;
  building?: string | null;
  floor?: string | null;
  apartment?: string | null;
  landmark?: string | null;
  notes?: string | null;
  isDefault?: boolean;
}

export interface CreateOrderInput {
  idempotencyKey: string;
  paymentMethod: PaymentMethod;
  customerPhone: string;
  notes?: string | null;
  shippingAddressId?: string;
  newAddress?: NewAddressInput;
  saveNewAddress?: boolean;
}

export const DEFAULT_CURRENCY = "EGP";
