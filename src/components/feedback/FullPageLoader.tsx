import logoUFPS from '../../assets/Logo-vertical.png';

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
    <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
  </div>
);

export default FullPageLoader;
