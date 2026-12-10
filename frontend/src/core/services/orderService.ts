import { apiRequest } from './httpClient';
import type { ApiItemResponse, ApiListResponse } from '../types/api';
import type { CreateOrderPayload, Order } from '../types/order';

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const response = await apiRequest<ApiItemResponse<Order>>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function getOrders(): Promise<Order[]> {
  const response = await apiRequest<ApiListResponse<Order>>('/orders');
  return response.data;
}

export async function getOrderById(id: number): Promise<Order> {
  const response = await apiRequest<ApiItemResponse<Order>>(`/orders/${id}`);
  return response.data;
}
