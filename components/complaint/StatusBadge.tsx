import { Clock, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { type ComplaintStatus, STATUS_CONFIG } from '@/lib/types';

interface StatusBadgeProps {
  status: ComplaintStatus;
  size?: 'sm' | 'md';
}

const iconMap = {
  Clock,
  RefreshCw,
  CheckCircle,
  XCircle,
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = iconMap[config.icon as keyof typeof iconMap];

  const sizeClasses = size === 'sm'
    ? 'px-2.5 py-0.5 text-xs gap-1'
    : 'px-3.5 py-1.5 text-sm gap-1.5';

  return (
    <span
      className={`status-pill ${sizeClasses}`}
      style={{ backgroundColor: config.color }}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      {status}
    </span>
  );
}
