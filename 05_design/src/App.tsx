import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
  addToCart,
  getCart,
  removeFromCart,
  updateCartItem,
  checkout,
} from './api';
import type { Product, ProductCreate, CartItem } from './types';
import { Modal } from './components/Modal';
// StatusBadge intentionally removed from main layout to match provided design screenshot
// (can be reintroduced if needed)
import { useApiHealth } from './hooks/useApiHealth';
import { ProductCard } from './components/ProductCard.js';
import { Cart } from './components/Cart';
import './index.css';

interface FormState {
  id?: number;
  name: string;
  price: string;
  description: string;
  stock: string;
}
const emptyForm: FormState = {
  name: '',
  price: '',
  description: '',
  stock: '',
};

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [filter, setFilter] = useState('');
  const [detailsProduct, setDetailsProduct] = useState<Product | null>(null);

  const refresh = useCallback(() => setRefreshIndex((i) => i + 1), []);
  const apiBase =
    (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:8000';
  const { status: apiStatus } = useApiHealth(apiBase, 15000);

  useEffect(() => {
    const abort = new AbortController();
    setLoading(true);
    listProducts(abort.signal)
      .then(setProducts)
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message);
      })
      .finally(() => setLoading(false));
    return () => abort.abort();
  }, [refreshIndex]);

  // Load cart data
  useEffect(() => {
    const abort = new AbortController();
    getCart(abort.signal)
      .then(setCartItems)
      .catch((e) => {
        if (e.name !== 'AbortError') {
          console.error('Failed to load cart:', e.message);
        }
      });
    return () => abort.abort();
  }, [refreshIndex]);

  const handleAddToCart = async (product: Product) => {
    try {
      setError(null);
      await addToCart({ product_id: product.id, quantity: 1 });
      // Refresh both products and cart
      refresh();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleRemoveFromCart = async (cartItemId: number) => {
    try {
      setError(null);
      await removeFromCart(cartItemId);
      refresh();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleUpdateQuantity = async (cartItemId: number, quantity: number) => {
    try {
      setError(null);
      await updateCartItem(cartItemId, quantity);
      refresh();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleCheckout = async () => {
    try {
      setIsCheckingOut(true);
      setError(null);
      await checkout();
      refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const openCreate = () => {
    setForm(emptyForm);
    setFormOpen(true);
  };
  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      price: String(p.price),
      description: p.description || '',
      stock: String(p.stock),
    });
    setFormOpen(true);
  };

  const valid = useMemo(() => {
    return (
      form.name.trim() &&
      !isNaN(Number(form.price)) &&
      !isNaN(Number(form.stock))
    );
  }, [form]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setSubmitting(true);
    setError(null);
    const payload: ProductCreate = {
      name: form.name.trim(),
      price: Number(form.price),
      description: form.description.trim() || undefined,
      stock: Number(form.stock),
    };
    try {
      if (form.id) {
        await updateProduct(form.id, payload);
      } else {
        await createProduct(payload);
      }
      setFormOpen(false);
      refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteProduct(deleting.id);
      setDeleting(null);
      refresh();
    } catch (e: any) {
      setError(e.message);
    }
  }

  const filteredProducts = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
    );
  }, [products, filter]);

  return (
    <div className='min-h-screen flex flex-col pt-6 pb-16 w-full px-4 md:px-10 xl:px-[160px]'>
      <main className='flex-1 space-y-6'>
        {error && (
          <div className='p-3 rounded-md bg-red-50 text-red-700 text-sm border border-red-200'>
            {error}
          </div>
        )}
        <h1 className='text-[13.2px] font-normal leading-[1.59] tracking-tight text-brand-text'>
          Product Management
        </h1>
        <div className='flex items-center justify-between gap-6 pr-4 xl:pr-16 max-w-full'>
          <div className='relative w-full max-w-[392px]'>
            <span className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10'>
              <svg
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <circle cx='11' cy='11' r='8' />
                <line x1='21' y1='21' x2='16.65' y2='16.65' />
              </svg>
            </span>
            <input
              className='search-input'
              placeholder='Search products...'
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label='Search products'
            />
          </div>
          <button
            className='btn-dark min-w-[116px] h-[31.5px] text-[11.3px] flex items-center gap-1 justify-center'
            onClick={openCreate}
            disabled={apiStatus === 'down'}
          >
            <svg
              width='8'
              height='8'
              viewBox='0 0 12 12'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.5'
            >
              <path d='M6 1v10M1 6h10' />
            </svg>
            Add Product
          </button>
        </div>
        <div className='product-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 mt-4'>
          {filteredProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onEdit={openEdit}
              onDelete={setDeleting}
              onOpenDetails={setDetailsProduct}
              onAddToCart={handleAddToCart}
            />
          ))}
          {!loading && filteredProducts.length === 0 && (
            <div className='col-span-full text-center text-gray-500 text-sm py-14'>
              {products.length === 0
                ? 'No products yet. Create one.'
                : 'No matches for your search.'}
            </div>
          )}
          {loading && (
            <div className='col-span-full text-center text-gray-400 animate-pulse py-14'>
              Loading...
            </div>
          )}
        </div>
      </main>
      {/* Footer removed per request */}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Edit Product' : 'Add New Product'}
        size='sm'
        footer={
          <>
            <button
              className='h-8 px-4 rounded-md border border-gray-300 text-[12px] bg-white hover:bg-gray-50'
              onClick={() => setFormOpen(false)}
              disabled={submitting}
              type='button'
            >
              Cancel
            </button>
            <button
              className='h-8 px-4 rounded-md text-[12px] font-medium text-white bg-brand-dark hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed'
              disabled={!valid || submitting}
              onClick={() => {
                (
                  document.getElementById('product-form') as HTMLFormElement
                )?.requestSubmit();
              }}
              type='button'
            >
              {form.id ? 'Update Product' : 'Add Product'}
            </button>
          </>
        }
      >
        <form id='product-form' onSubmit={submit} className='space-y-6'>
          <div className='space-y-6'>
            <div>
              <label className='block text-[12px] font-medium text-black mb-2'>
                Product Name
              </label>
              <input
                name='name'
                value={form.name}
                onChange={onChange}
                required
                placeholder='Enter product name'
                className='input h-8 text-[12px] bg-[#F3F3F5] border-transparent focus:border-primary-500 placeholder:text-gray-500'
                maxLength={120}
              />
            </div>
            <div>
              <label className='block text-[12px] font-medium text-black mb-2'>
                Description
              </label>
              <textarea
                name='description'
                value={form.description}
                onChange={onChange}
                placeholder='Enter product description'
                className='input min-h-[72px] resize-y text-[12px] bg-[#F3F3F5] border-transparent focus:border-primary-500 placeholder:text-gray-500'
              />
            </div>
            <div className='grid grid-cols-2 gap-6'>
              <div>
                <label className='block text-[12px] font-medium text-black mb-2'>
                  Price ($)
                </label>
                <input
                  name='price'
                  value={form.price}
                  onChange={onChange}
                  required
                  placeholder='0.00'
                  className='input h-8 text-[12px] bg-[#F3F3F5] border-transparent focus:border-primary-500 placeholder:text-gray-500'
                  type='number'
                  step='0.01'
                />
              </div>
              <div>
                <label className='block text-[12px] font-medium text-black mb-2'>
                  Stock
                </label>
                <input
                  name='stock'
                  value={form.stock}
                  onChange={onChange}
                  required
                  placeholder='0'
                  className='input h-8 text-[12px] bg-[#F3F3F5] border-transparent focus:border-primary-500 placeholder:text-gray-500'
                  type='number'
                />
              </div>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        size='md'
        hideClose
        footer={
          <>
            <button
              className='h-10 px-6 rounded-md border border-gray-300 text-[16px] font-medium bg-white hover:bg-gray-50'
              onClick={() => setDeleting(null)}
            >
              Cancel
            </button>
            <button
              className='h-10 px-6 rounded-md text-[16px] font-medium text-white bg-[#C22D3D] hover:bg-[#ad2735] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C22D3D]'
              onClick={confirmDelete}
            >
              Delete Product
            </button>
          </>
        }
      >
        <h2 className='text-[20px] font-semibold leading-tight mb-6'>
          Delete Product
        </h2>
        <p className='text-[16px] leading-[1.5] text-[#717182]'>
          Are you sure you want to delete "{deleting?.name}"? This action cannot
          be undone.
        </p>
      </Modal>
      <Modal
        open={!!detailsProduct}
        onClose={() => setDetailsProduct(null)}
        title='Product Details'
        size='md'
      >
        {detailsProduct && (
          <div className='space-y-6'>
            <div className='text-[20px] font-medium leading-tight'>
              {detailsProduct.name}
            </div>
            <p className='text-[#717182] text-[18px] leading-[1.5]'>
              {detailsProduct.description || '—'}
            </p>
            <div className='h-px w-full bg-black/10' />
            <div className='grid grid-cols-2 gap-y-8 text-[14px]'>
              <div className='flex flex-col gap-2'>
                <span className='text-[#717182] text-[16px]'>Price:</span>
                <span className='text-black font-medium'>
                  $ {detailsProduct.price.toFixed(2)}
                </span>
              </div>
              <div className='flex flex-col gap-2'>
                <span className='text-[#717182] text-[16px]'>Stock:</span>
                <span className='text-black font-medium'>
                  {detailsProduct.stock} units
                </span>
              </div>
            </div>
            <div className='space-y-2 pt-4'>
              <div className='text-[#717182] text-[16px]'>Product ID:</div>
              <div className='text-black text-[14px]'>{detailsProduct.id}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Cart component */}
      <Cart
        cartItems={cartItems}
        onRemoveFromCart={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
        onCheckout={handleCheckout}
        isCheckingOut={isCheckingOut}
      />
    </div>
  );
}

export default App;
