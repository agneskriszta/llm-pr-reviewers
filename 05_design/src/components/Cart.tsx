import { useState } from 'react';
import type { CartItem } from '../types';

interface CartProps {
  cartItems: CartItem[];
  onRemoveFromCart: (cartItemId: number) => void;
  onUpdateQuantity: (cartItemId: number, quantity: number) => void;
  onCheckout: () => void;
  isCheckingOut: boolean;
}

export function Cart({
  cartItems,
  onRemoveFromCart,
  onUpdateQuantity,
  onCheckout,
  isCheckingOut,
}: CartProps) {
  const [isOpen, setIsOpen] = useState(false);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className='fixed bottom-4 left-4 z-50'>
      {/* Cart toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='bg-blue-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors relative'
        aria-label='Toggle cart'
      >
        <svg
          width='24'
          height='24'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path d='M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H19M17 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' />
        </svg>
        {totalItems > 0 && (
          <span className='absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center'>
            {totalItems > 99 ? '99+' : totalItems}
          </span>
        )}
      </button>

      {/* Cart panel */}
      {isOpen && (
        <div className='absolute bottom-16 left-0 bg-white rounded-lg shadow-xl border w-80 max-h-96 overflow-hidden'>
          <div className='p-4 border-b'>
            <div className='flex justify-between items-center'>
              <h3 className='font-semibold text-lg'>Shopping Cart</h3>
              <button
                onClick={() => setIsOpen(false)}
                className='text-gray-500 hover:text-gray-700'
                aria-label='Close cart'
              >
                <svg
                  width='20'
                  height='20'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                >
                  <line x1='18' y1='6' x2='6' y2='18'></line>
                  <line x1='6' y1='6' x2='18' y2='18'></line>
                </svg>
              </button>
            </div>
          </div>

          <div className='max-h-60 overflow-y-auto'>
            {cartItems.length === 0 ? (
              <div className='p-6 text-center text-gray-500'>
                Your cart is empty
              </div>
            ) : (
              <div className='p-4 space-y-3'>
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className='flex items-center gap-3 p-2 border rounded-lg'
                  >
                    <div className='flex-1'>
                      <h4 className='font-medium text-sm'>
                        {item.product.name}
                      </h4>
                      <p className='text-xs text-gray-600'>
                        ${item.product.price.toFixed(2)} each
                      </p>
                    </div>
                    <div className='flex items-center gap-2'>
                      <button
                        onClick={() =>
                          onUpdateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className='w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm'
                      >
                        -
                      </button>
                      <span className='w-8 text-center text-sm'>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          onUpdateQuantity(item.id, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.product.stock}
                        className='w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm'
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => onRemoveFromCart(item.id)}
                      className='text-red-500 hover:text-red-700 p-1'
                      aria-label={`Remove ${item.product.name} from cart`}
                    >
                      <svg
                        width='16'
                        height='16'
                        viewBox='0 0 24 24'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='2'
                      >
                        <polyline points='3 6 5 6 21 6' />
                        <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className='p-4 border-t bg-gray-50'>
              <div className='flex justify-between items-center mb-3'>
                <span className='font-semibold'>
                  Total: ${totalPrice.toFixed(2)}
                </span>
                <span className='text-sm text-gray-600'>
                  {totalItems} item{totalItems !== 1 ? 's' : ''}
                </span>
              </div>
              <button
                onClick={onCheckout}
                disabled={isCheckingOut}
                className='w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium'
              >
                {isCheckingOut ? 'Processing...' : 'Checkout'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
