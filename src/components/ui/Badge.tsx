export type BadgeColor = 'red' | 'green' | 'blue' | 'purple' | 'amber' | 'gray';

interface BadgeProps {
  color: BadgeColor;
  children: React.ReactNode;
  className?: string;
}

const colorMap: Record<BadgeColor, string> = {
  red:    'bg-red-100 text-red-800',
  green:  'bg-green-100 text-green-800',
  blue:   'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
  amber:  'bg-amber-100 text-amber-800',
  gray:   'bg-gray-100 text-gray-700',
};

export const Badge = ({ color, children, className = '' }: BadgeProps) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${colorMap[color]} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
