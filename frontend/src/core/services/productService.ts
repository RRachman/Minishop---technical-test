import { apiRequest } from './httpClient';
import type { ApiItemResponse, ApiListResponse } from '../types/api';
import type { Product, ProductPayload } from '../types/product';

export interface ProductQueryParams {
  search?: string;
  category?: string;
}

export async function getProducts(
  params: ProductQueryParams = {},
): Promise<Product[]> {
  const query = new URLSearchParams();

  if (params.search?.trim()) {
    query.set('search', params.search.trim());
  }

  if (params.category && params.category !== 'All') {
    query.set('category', params.category);
  }

  const queryString = query.toString();
  const path = queryString ? `/products?${queryString}` : '/products';
  const response = await apiRequest<ApiListResponse<Product>>(path);

  return response.data;
}

export async function getProduct(id: number): Promise<Product> {
  const response = await apiRequest<ApiItemResponse<Product>>(`/products/${id}`);
  return response.data;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  const response = await apiRequest<ApiItemResponse<Product>>('/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function updateProduct(
  id: number,
  payload: ProductPayload,
): Promise<Product> {
  const response = await apiRequest<ApiItemResponse<Product>>(
    `/products/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );
  return response.data;
}

export async function deleteProduct(id: number): Promise<void> {
  await apiRequest<{ message: string }>(`/products/${id}`, {
    method: 'DELETE',
  });
}
