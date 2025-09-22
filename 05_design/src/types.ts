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
