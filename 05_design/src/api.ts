import type {
  Product,
  ProductCreate,
  ProductUpdate,
  CartItem,
  AddToCartRequest,
} from './types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = res.statusText || 'Request failed';
    try {
      const data = await res.json();
      if ((data as any).detail) message = (data as any).detail;
    } catch (_) {
      /* ignore body parse */
    }
    throw new Error(message);
  }
  return res.json();
}

export async function listProducts(signal?: AbortSignal): Promise<Product[]> {
  try {
    const res = await fetch(`${BASE_URL}/products/`, { signal });
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error(
        `Cannot reach backend API at ${BASE_URL}. Is the FastAPI server running?`
      );
    }
    throw e;
  }
}

export async function createProduct(data: ProductCreate): Promise<Product> {
  try {
    const res = await fetch(`${BASE_URL}/products/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error creating product. Backend unreachable.');
    }
    throw e;
  }
}

export async function updateProduct(
  id: number,
  data: ProductUpdate
): Promise<Product> {
  try {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error updating product. Backend unreachable.');
    }
    throw e;
  }
}

export async function deleteProduct(id: number): Promise<void> {
  try {
    const res = await fetch(`${BASE_URL}/products/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      throw new Error('Failed to delete');
    }
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error deleting product. Backend unreachable.');
    }
    throw e;
  }
}

// Cart API functions
export async function addToCart(data: AddToCartRequest): Promise<CartItem> {
  try {
    const res = await fetch(`${BASE_URL}/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error adding to cart. Backend unreachable.');
    }
    throw e;
  }
}

export async function getCart(signal?: AbortSignal): Promise<CartItem[]> {
  try {
    const res = await fetch(`${BASE_URL}/cart`, { signal });
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error fetching cart. Backend unreachable.');
    }
    throw e;
  }
}

export async function removeFromCart(cartItemId: number): Promise<void> {
  try {
    const res = await fetch(`${BASE_URL}/cart/${cartItemId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      throw new Error('Failed to remove from cart');
    }
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error removing from cart. Backend unreachable.');
    }
    throw e;
  }
}

export async function updateCartItem(
  cartItemId: number,
  quantity: number
): Promise<CartItem> {
  try {
    const res = await fetch(
      `${BASE_URL}/cart/${cartItemId}?quantity=${quantity}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error updating cart item. Backend unreachable.');
    }
    throw e;
  }
}

export async function checkout(): Promise<{ message: string }> {
  try {
    const res = await fetch(`${BASE_URL}/cart/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return await json(res);
  } catch (e: any) {
    if (e.name === 'TypeError') {
      throw new Error('Network error during checkout. Backend unreachable.');
    }
    throw e;
  }
}
