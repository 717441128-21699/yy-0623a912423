import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { classNames } from '@/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'flat';
  trendValue?: number;
  icon: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger';
  subtitle?: string;
}

export default function StatCard({
  title,
  value,
  unit,
  trend,
  trendValue,
  icon,
  color = 'primary',
  subtitle,
}: StatCardProps) {
  const colorClasses = {
    primary: 'from-primary-50 to-primary-100 text-primary-600',
    success: 'from-success-50 to-success-100 text-success-600',
    warning: 'from-warning-50 to-warning-100 text-warning-600',
    danger: 'from-danger-50 to-danger-100 text-danger-600',
  };

  const iconBgClasses = {
    primary: 'bg-primary-100 text-primary-600',
    success: 'bg-success-100 text-success-600',
    warning: 'bg-warning-100 text-warning-600',
    danger: 'bg-danger-100 text-danger-600',
  };

  return (
    <div className="stat-card group">
      <div className={classNames(
        'absolute top-0 right-0 w-32 h-32 rounded-full opacity-40 blur-2xl -translate-y-1/2 translate-x-1/2',
        `bg-gradient-to-br ${colorClasses[color]}`
      )}></div>
      
      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <p className="text-sm text-ink-600 font-medium">{title}</p>
          <div className={classNames(
            'w-10 h-10 rounded-md flex items-center justify-center',
            iconBgClasses[color]
          )}>
            {icon}
          </div>
        </div>
        
        <div className="flex items-baseline gap-1 mb-1">
          <span className="text-3xl font-semibold text-ink-900 font-serif">{value}</span>
          {unit && <span className="text-sm text-ink-500">{unit}</span>}
        </div>
        
        {subtitle && (
          <p className="text-sm text-ink-500 mb-3">{subtitle}</p>
        )}
        
        {trend && trendValue !== undefined && (
          <div className={classNames(
            'inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-sm',
            trend === 'up' && 'bg-success-50 text-success-600',
            trend === 'down' && 'bg-danger-50 text-danger-600',
            trend === 'flat' && 'bg-ink-100 text-ink-600',
          )}>
            {trend === 'up' && <TrendingUp className="w-3 h-3" />}
            {trend === 'down' && <TrendingDown className="w-3 h-3" />}
            {trend === 'flat' && <Minus className="w-3 h-3" />}
            <span>{trendValue > 0 ? '+' : ''}{trendValue}%</span>
            <span className="text-ink-400 ml-1">较上月</span>
          </div>
        )}
      </div>
    </div>
  );
}
