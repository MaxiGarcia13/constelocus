import type { VisibilityStatus } from '@/domain/visibility';
import { useTranslation } from 'react-i18next';
import { formatVisibilityLabel } from '@/i18n/format-directions';
import { cn } from '@/lib/cn';

interface StatusBadgeProps {
  status: VisibilityStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation();

  return (
    <span
      role="status"
      className={cn(
        'inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold tracking-wide',
        status === 'visible' && 'bg-tertiary-container text-on-tertiary-container',
        status === 'rising-soon' && 'bg-accent text-on-accent',
        status === 'below-horizon' && 'bg-surface-container-highest text-on-surface-variant',
        className,
      )}
    >
      {formatVisibilityLabel(t, status)}
    </span>
  );
}
