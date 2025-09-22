import type { ApiHealth } from '../hooks/useApiHealth';

export function StatusBadge({ status }: { status: ApiHealth }) {
  const styles: Record<ApiHealth, string> = {
    unknown: 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200',
    up: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    down: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
  };
  const label: Record<ApiHealth, string> = {
    unknown: 'Checking…',
    up: 'API Online',
    down: 'API Offline',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium tracking-wide ${styles[status]}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          status === 'up'
            ? 'bg-emerald-500'
            : status === 'down'
            ? 'bg-red-500'
            : 'bg-gray-400'
        } animate-pulse`}
      ></span>
      {label[status]}
    </span>
  );
}
