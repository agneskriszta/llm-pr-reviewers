import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onOpenDetails: (p: Product) => void;
  onAddToCart: (p: Product) => void;
}

export function ProductCard({
  product,
  onEdit,
  onDelete,
  onOpenDetails,
  onAddToCart,
}: ProductCardProps) {
  return (
    <div className='product-card flex flex-col'>
      <div className='mb-3'>
        <div className='flex justify-between items-start mb-2'>
          <h3 className='product-card__title flex-1' title={product.name}>
            {product.name}
          </h3>
          <button
            className='w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center hover:bg-green-600 ml-2 disabled:opacity-50 disabled:cursor-not-allowed'
            onClick={() => onAddToCart(product)}
            disabled={product.stock === 0}
            aria-label={`Add ${product.name} to cart`}
            title={product.stock === 0 ? 'Out of stock' : 'Add to cart'}
          >
            <svg
              width='12'
              height='12'
              viewBox='0 0 12 12'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M6 1v10M1 6h10' />
            </svg>
          </button>
        </div>
        <p
          className='product-card__desc mb-4'
          title={product.description || ''}
        >
          {product.description || '—'}
        </p>
        <div className='flex justify-between items-start'>
          <div className='flex flex-col'>
            <span className='product-card__price'>
              ${product.price.toFixed(2)}
            </span>
          </div>
          <div className='text-[11px] text-gray-600'>
            <span className='font-medium text-gray-700'>Stock:</span>{' '}
            <span
              className={product.stock === 0 ? 'text-red-500 font-medium' : ''}
            >
              {product.stock}
            </span>
          </div>
        </div>
      </div>
      <div className='mt-auto flex gap-2 pt-2'>
        <button
          className='flex-1 h-7 rounded-md border border-gray-200 text-[11px] flex items-center justify-center gap-1 hover:bg-gray-50'
          onClick={() => onOpenDetails(product)}
        >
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
            <circle cx='12' cy='12' r='3' />
            <path d='M2 12s4-8 10-8 10 8 10 8-4 8-10 8-10-8-10-8Z' />
          </svg>
          View
        </button>
        <button
          className='flex-1 h-7 rounded-md border border-gray-200 text-[11px] flex items-center justify-center gap-1 hover:bg-gray-50'
          onClick={() => onEdit(product)}
        >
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
            <path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' />
            <path d='M18.375 2.625a1.767 1.767 0 0 1 2.5 2.5L12 14l-4 1 1-4 9.375-8.375Z' />
          </svg>
          Edit
        </button>
        <button
          className='w-7 h-7 rounded-md bg-[#D4183D] text-white flex items-center justify-center hover:bg-[#b91334]'
          onClick={() => onDelete(product)}
          aria-label={`Delete ${product.name}`}
        >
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
            <polyline points='3 6 5 6 21 6' />
            <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' />
            <line x1='10' y1='11' x2='10' y2='17' />
            <line x1='14' y1='11' x2='14' y2='17' />
          </svg>
        </button>
      </div>
    </div>
  );
}
