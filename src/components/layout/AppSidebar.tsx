import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { LogOut } from 'lucide-react';
import logoUFPS from '../../assets/Logo-vertical.png';

export const AppSidebar = () => {
  const logout   = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-slate-800 text-white flex flex-col shrink-0">
      <div className="p-5 flex items-center gap-3 border-b border-slate-700">
        <img src={logoUFPS} alt="UFPS" className="h-10 object-contain" />
        <span className="text-xs font-bold leading-tight text-slate-200">
          Sistema de<br />Alertas Tempranas
        </span>
      </div>

      <div className="flex-1" />

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-700 text-red-400 text-sm transition-colors"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;
