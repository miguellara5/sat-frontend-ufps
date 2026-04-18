import type { UseFormRegisterReturn } from 'react-hook-form';

interface RememberMeProps {
  registration: UseFormRegisterReturn;
}

export const RememberMe = ({ registration }: RememberMeProps) => (
  <div className="flex items-center gap-2">
    <input
      id="rememberMe"
      type="checkbox"
      className="w-4 h-4 rounded border-gray-300 accent-red-600"
      {...registration}
    />
    <label htmlFor="rememberMe" className="text-sm text-gray-600 cursor-pointer select-none">
      Recordar mis datos
    </label>
  </div>
);

export default RememberMe;
