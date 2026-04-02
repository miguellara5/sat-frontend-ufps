import { X, Bell } from 'lucide-react';

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    title: 'Nuevo estudiante en riesgo',
    message: 'El estudiante Juan Pérez presenta riesgo alto en Sistemas Distribuidos.',
    time: 'Hace 5 min',
    read: false,
  },
  {
    id: 2,
    title: 'Seguimiento pendiente',
    message: 'Tienes un seguimiento sin completar de la semana pasada.',
    time: 'Hace 2 horas',
    read: false,
  },
  {
    id: 3,
    title: 'Reporte generado',
    message: 'El reporte del semestre 2026-1 está disponible.',
    time: 'Ayer',
    read: true,
  },
];

interface NotificationSidebarProps {
  onClose: () => void;
}

export const NotificationSidebar = ({ onClose }: NotificationSidebarProps) => (
  <div className="fixed inset-0 z-40 flex justify-end">
    {/* Backdrop */}
    <div
      className="absolute inset-0 bg-black/30"
      onClick={onClose}
    />

    {/* Panel */}
    <div className="relative w-80 h-full bg-white shadow-2xl flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Bell size={18} style={{ color: '#C0392B' }} />
          <h2 className="text-sm font-semibold text-gray-800">Notificaciones</h2>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
        {mockNotifications.map((n) => (
          <div
            key={n.id}
            className={`px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer ${!n.read ? 'bg-red-50/40' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className={`text-sm font-medium ${n.read ? 'text-gray-700' : 'text-gray-900'}`}>
                {n.title}
              </p>
              {!n.read && (
                <span className="mt-1 w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: '#C0392B' }} />
              )}
            </div>
            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
            <p className="text-xs text-gray-400 mt-1.5">{n.time}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default NotificationSidebar;
