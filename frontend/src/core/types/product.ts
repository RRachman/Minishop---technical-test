export interface Product {
  id: number;
  name: string;
  price: number;
  description: string | null;
  image_url: string | null;
  category: string;
  stock: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface ProductPayload {
  name: string;
  price: number;
  description?: string | null;
  image_url?: string | null;
  category: string;
  stock: number;
}
