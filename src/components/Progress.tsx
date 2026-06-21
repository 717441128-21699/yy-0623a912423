import { classNames } from '@/utils';

interface ProgressProps {
  value: number;
  max?: number;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
}

export default function Progress({
  value,
  max = 100,
  color = 'primary',
  size = 'md',
  showLabel = false,
  label,
}: ProgressProps) {
  const percentage = Math.min((value / max) * 100, 100);
  
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500',
  };
  
  const heightClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-ink-600">{label}</span>
          <span className="text-xs font-medium text-ink-900">{percentage.toFixed(1)}%</span>
        </div>
      )}
      <div className={classNames('progress-bar', heightClasses[size])}>
        <div
          className={classNames('progress-fill', colorClasses[color])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
