import logoUFPS from '../../assets/Logo-vertical.png';
import { Spinner } from '../ui/Spinner';

export const FullPageLoader = () => (
  <div
    className="min-h-screen flex flex-col items-center justify-center gap-4"
    style={{ backgroundColor: '#FDF0EF' }}
  >
    <img
      src={logoUFPS}
      alt="Universidad Francisco de Paula Santander"
      className="h-20 object-contain opacity-90"
    />
    <Spinner size={32} />
  </div>
);

export default FullPageLoader;
