import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCircle, LogOut, HelpCircle, BookOpen } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useTourStore } from '../../store/tourStore';
import { authService } from '../../features/auth/services/authService';

interface ProfileDropdownProps {
  onClose: () => void;
}

export const ProfileDropdown = ({ onClose }: ProfileDropdownProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const startTour = useTourStore((state) => state.startTour);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const handleLogout = async () => {
    await authService.logout();   // revoca en MongoDB + borra cookie httpOnly
    navigate('/login');
  };

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50"
    >
      {user && (
        <div className="px-4 py-3 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-800 truncate">
            {user.nombre ?? user.username}
          </p>
          <p className="text-xs text-gray-400 truncate">{user.email ?? user.username}</p>
        </div>
      )}

      <button
        onClick={() => { navigate('/perfil'); onClose(); }}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <UserCircle size={16} className="text-gray-400" />
        Perfil
      </button>

      <button
        onClick={() => { startTour(); onClose(); }}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <HelpCircle size={16} className="text-gray-400" />
        Ver tutorial
      </button>

      <button
        onClick={() => { navigate('/ayuda'); onClose(); }}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <BookOpen size={16} className="text-gray-400" />
        Manual de usuario
      </button>

      <button
        onClick={handleLogout}
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
      >
        <LogOut size={16} />
        Cerrar sesión
      </button>
    </div>
  );
};

export default ProfileDropdown;
