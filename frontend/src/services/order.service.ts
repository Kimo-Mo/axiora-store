import api from '../lib/api/axios';
import type { CreateOrderPayload } from '@/types/checkout';
import type { CheckoutQuoteDto } from '@/types/checkout';
import type { StorePaymentMethod } from '@/types/payment';
import type { OrderDto, OrderListResultDto } from '@/types/order';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: { message?: string; code?: string };
}

export const orderService = {
  /**
   * Server-computed pre-order totals for the current cart + selected governorate.
   * Creates nothing; amounts are recomputed at order creation (FR-005/FR-006).
   */
  quote: async (payload: {
    governorate: string;
    paymentMethod: StorePaymentMethod;
  }): Promise<CheckoutQuoteDto> => {
    const response = await api.post<ApiResponse<CheckoutQuoteDto>>('/checkout/quote', payload);
    return response.data.data;
  },

  /**
   * Create an order (transactional, idempotent via `idempotencyKey`).
   * COD applies a fee and a phone-verification gate; ONLINE applies neither.
   * A 200 replay response returns the already-created order.
   */
  create: async (payload: CreateOrderPayload): Promise<OrderDto> => {
    const response = await api.post<ApiResponse<OrderDto>>('/orders', payload);
    return response.data.data;
  },

  /** Paginated list of the requesting customer's orders (newest first). */
  list: async (params?: { page?: number; limit?: number; status?: string }): Promise<OrderListResultDto> => {
    const response = await api.get<ApiResponse<OrderListResultDto>>('/orders', { params });
    return response.data.data;
  },

  /** Full detail for an order owned by the caller. */
  detail: async (orderNumber: string): Promise<OrderDto> => {
    const response = await api.get<ApiResponse<OrderDto>>(
      `/orders/${encodeURIComponent(orderNumber)}`
    );
    return response.data.data;
  },

  /** Cancel a PENDING/CONFIRMED order; reserved stock is released. */
  cancel: async (orderNumber: string): Promise<OrderDto & { refundRecorded: boolean }> => {
    const response = await api.post<ApiResponse<OrderDto & { refundRecorded: boolean }>>(
      `/orders/${encodeURIComponent(orderNumber)}/cancel`
    );
    return response.data.data;
  },
};
