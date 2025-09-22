/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      borderRadius: {
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
      },
      boxShadow: {
        'elev-1': '0 1px 2px 0 rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)',
        'elev-2':
          '0 2px 4px -2px rgba(0,0,0,0.08), 0 4px 8px -1px rgba(0,0,0,0.06)',
        'elev-3':
          '0 4px 6px -2px rgba(0,0,0,0.1), 0 8px 12px -2px rgba(0,0,0,0.08)',
      },
      fontSize: {
        xs: ['12px', '18px'],
        sm: ['13px', '20px'],
        base: ['14px', '22px'],
        lg: ['16px', '24px'],
        xl: ['18px', '26px'],
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.5rem',
          lg: '2rem',
          xl: '2.5rem',
        },
      },
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9ecff',
          200: '#bcdcfe',
          300: '#90c7fd',
          400: '#5aaafc',
          500: '#318ef8',
          600: '#166fde',
          700: '#0d56b1',
          800: '#0f4a8e',
          900: '#123f72',
        },
        brand: {
          dark: '#030213',
          text: '#0A0A0A',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
        red: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
    },
  },
  plugins: [],
};
