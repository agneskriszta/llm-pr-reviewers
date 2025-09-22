import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  /**
   * Figma widths:
   * add/edit: 388px (sm)
   * delete/details: 444px (md)
   * legacy / potential future wider dialogs: 599px (lg)
   */
  size?: 'sm' | 'md' | 'lg';
  hideClose?: boolean;
  /** Add custom class to panel when needed */
  panelClassName?: string;
  /** Alignment for footer buttons */
  footerAlign?: 'start' | 'end';
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  hideClose,
  panelClassName = '',
  footerAlign = 'end',
}: ModalProps) {
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [open, onClose]);

  if (!open) return null;
  // Map to exact Figma target widths
  const widthClass =
    size === 'sm'
      ? 'max-w-[388px]'
      : size === 'md'
      ? 'max-w-[444px]'
      : 'max-w-[599px]';
  return (
    <div className='modal-backdrop' role='dialog' aria-modal='true'>
      <div
        className={`modal-panel ${widthClass} ${panelClassName}`.trim()}
        style={{ padding: '21px 22px 24px' }}
      >
        {!hideClose && (
          <button
            onClick={onClose}
            className='absolute top-3 right-3 text-gray-400 hover:text-gray-600'
            aria-label='Close'
          >
            ✕
          </button>
        )}
        {title && (
          <h2 className='text-[16px] font-semibold leading-[1] mb-4 pr-8'>
            {title}
          </h2>
        )}
        <div className='space-y-5 text-[12px] leading-[1.45]'>{children}</div>
        {footer && (
          <div
            className={`mt-6 flex gap-2 text-[12px] ${
              footerAlign === 'start' ? 'justify-start' : 'justify-end'
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
