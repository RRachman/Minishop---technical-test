export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  total_amount: number;
  status: string;
  items_count?: number;
  items?: OrderItem[];
  created_at: string | null;
  updated_at: string | null;
}

export interface CreateOrderPayload {
  customer_name?: string;
  items: {
    product_id: number;
    quantity: number;
  }[];
}
