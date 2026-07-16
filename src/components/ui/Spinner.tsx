interface SpinnerProps {
  size?: number;
  thicknessClass?: string;
  colorClass?: string;
  trackColorClass?: string;
  className?: string;
}

export function Spinner({
  size = 40,
  thicknessClass = 'border-4',
  colorClass = 'border-t-red-600',
  trackColorClass = 'border-gray-200',
  className = '',
}: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className={`rounded-full ${trackColorClass} ${thicknessClass} ${colorClass} animate-spin ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export default Spinner;
