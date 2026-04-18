import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';

type AlertVariant = 'error' | 'warning' | 'info' | 'success';

interface AlertProps {
  variant: AlertVariant;
  title?: string;
  message: string;
  className?: string;
}

const config: Record<
  AlertVariant,
  { bg: string; border: string; iconClass: string; titleColor: string; msgColor: string; Icon: React.ElementType }
> = {
  error:   { bg: 'bg-red-50',   border: 'border-red-300',   iconClass: 'text-red-500',   titleColor: 'text-red-600',   msgColor: 'text-red-700',   Icon: XCircle },
  warning: { bg: 'bg-amber-50', border: 'border-amber-300', iconClass: 'text-amber-500', titleColor: 'text-amber-600', msgColor: 'text-amber-700', Icon: AlertCircle },
  info:    { bg: 'bg-blue-50',  border: 'border-blue-300',  iconClass: 'text-blue-500',  titleColor: 'text-blue-600',  msgColor: 'text-blue-700',  Icon: Info },
  success: { bg: 'bg-green-50', border: 'border-green-300', iconClass: 'text-green-500', titleColor: 'text-green-600', msgColor: 'text-green-700', Icon: CheckCircle },
};

export const Alert = ({ variant, title, message, className = '' }: AlertProps) => {
  const { bg, border, iconClass, titleColor, msgColor, Icon } = config[variant];
  return (
    <div className={`flex gap-3 rounded-lg border ${border} ${bg} px-4 py-3 ${className}`}>
      <Icon size={18} className={`${iconClass} shrink-0 mt-0.5`} />
      <div>
        {title && (
          <p className={`text-xs font-bold uppercase tracking-wide ${titleColor}`}>{title}</p>
        )}
        <p className={`text-xs ${msgColor} ${title ? 'mt-0.5' : ''}`}>{message}</p>
      </div>
    </div>
  );
};

export default Alert;
