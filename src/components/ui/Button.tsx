import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'danger' | 'outline' | 'ghost';
type ButtonSize    = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white border-transparent',
  danger:  'text-white border-transparent hover:opacity-90',
  outline: 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300',
  ghost:   'bg-gray-100 hover:bg-gray-200 text-gray-600 border-transparent',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-3 text-sm',
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  children,
  disabled,
  className = '',
  style,
  ...props
}: ButtonProps) => (
  <button
    disabled={disabled || isLoading}
    style={variant === 'danger' ? { backgroundColor: '#C0392B', ...style } : style}
    className={`inline-flex items-center justify-center gap-2 rounded-lg border font-semibold transition-colors disabled:opacity-60
      ${variantClass[variant]} ${sizeClass[size]} ${className}`}
    {...props}
  >
    {isLoading ? <Loader2 size={16} className="animate-spin" /> : leftIcon}
    {children}
  </button>
);

export default Button;
