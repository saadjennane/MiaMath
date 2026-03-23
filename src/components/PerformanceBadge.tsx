import { PerformanceColor } from '@/lib/types';
import { performanceColorToLabel } from '@/lib/performance';

const badgeClasses: Record<PerformanceColor, string> = {
  dark_green: 'perf-dark-green',
  light_green: 'perf-light-green',
  yellow: 'perf-yellow',
  orange: 'perf-orange',
  red: 'perf-red',
};

export default function PerformanceBadge({
  color,
  size = 'md'
}: {
  color: PerformanceColor;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2',
  };

  return (
    <span className={`${badgeClasses[color]} ${sizeClasses[size]} rounded-full font-medium inline-block`}>
      {performanceColorToLabel(color)}
    </span>
  );
}
