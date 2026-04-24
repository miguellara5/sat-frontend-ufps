import { forwardRef } from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
  hasError?: boolean;
  rightElement?: React.ReactNode;
  labelSuffix?: React.ReactNode;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, icon, error, hasError, rightElement, labelSuffix, className, ...props }, ref) => {
    const borderClass = hasError
      ? 'border-red-500 ring-1 ring-red-400'
      : 'border-gray-300 focus-within:border-red-400 focus-within:ring-1 focus-within:ring-red-300';

    return (
      <div className={className}>
        {(label || labelSuffix) && (
          <div className="flex items-center justify-between mb-1">
            {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
            {labelSuffix && <span>{labelSuffix}</span>}
          </div>
        )}
        <div className={`flex items-center border rounded-lg px-3 py-2.5 gap-2 transition-all ${borderClass}`}>
          {icon && (
            <span className={`shrink-0 ${hasError ? 'text-red-400' : 'text-gray-400'}`}>
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className="flex-1 outline-none text-sm text-gray-700 bg-transparent placeholder-gray-400"
            {...props}
          />
          {rightElement && (
            <span className={`shrink-0 ${hasError ? 'text-red-400' : 'text-gray-400'}`}>
              {rightElement}
            </span>
          )}
        </div>
        {error && <span className="text-xs text-red-500 mt-1 block">{error}</span>}
      </div>
    );
  }
);

InputField.displayName = 'InputField';

export default InputField;
