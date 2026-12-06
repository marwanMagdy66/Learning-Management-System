import { apiClient } from "./apiClient";
import type { BackendOrder } from "@/types";

export interface BackendOrdersListResponse {
  orders: BackendOrder[];
  summary: {
    ordersCount: number;
    totalAmount: number;
    currency: string;
  };
}

export interface InitiatePaymentResponse {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  checkoutUrl: string;
}

/**
 * Service for NestJS /orders and /payments endpoints (Role: STUDENT).
 */
export const ordersService = {
  /**
   * Create a pending order for a published paid course.
   * POST /orders
   */
  async createOrder(courseId: string): Promise<BackendOrder> {
    return apiClient.post<BackendOrder>("/orders", { courseId });
  },

  /**
   * List authenticated student's orders.
   * GET /orders
   */
  async getMyOrders(): Promise<BackendOrdersListResponse> {
    return apiClient.get<BackendOrdersListResponse>("/orders");
  },

  /**
   * Cancel a pending order.
   * PATCH /orders/:id/cancel
   */
  async cancelOrder(orderId: string): Promise<BackendOrder> {
    return apiClient.patch<BackendOrder>(`/orders/${orderId}/cancel`);
  },

  /**
   * Initiate a Paymob payment session for a pending order.
   * POST /payments/orders/:orderId
   */
  async initiatePayment(orderId: string): Promise<InitiatePaymentResponse> {
    return apiClient.post<InitiatePaymentResponse>(`/payments/orders/${orderId}`);
  },
};
