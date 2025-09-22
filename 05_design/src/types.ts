export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string | null;
  stock: number;
}

export interface ProductCreate {
  name: string;
  price: number;
  description?: string;
  stock: number;
}

export type ProductUpdate = Partial<ProductCreate>;

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  product: Product;
}

export interface AddToCartRequest {
  product_id: number;
  quantity?: number;
}
