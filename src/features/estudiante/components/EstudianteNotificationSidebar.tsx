import { X, Bell, CheckCheck } from 'lucide-react';
import type { TimelineEvent, TimelineEventType } from '../types/estudianteTypes';

interface EstudianteNotificationSidebarProps {
  events: TimelineEvent[];
  readIds: Set<string>;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
}

function borderByType(tipo: TimelineEventType): string {
  switch (tipo) {
    case 'CITA':
      return 'border-l-indigo-400';
    case 'RIESGO':
      return 'border-l-red-400';
    case 'BENEFICIO':
      return 'border-l-green-400';
    case 'BITACORA':
      return 'border-l-blue-400';
    default:
      return 'border-l-amber-400';
  }
}

export const EstudianteNotificationSidebar = ({
  events,
  readIds,
  onMarkRead,
  onMarkAllRead,
  onClose,
}: EstudianteNotificationSidebarProps) => {
  const unreadCount = events.filter((e) => !readIds.has(e.id)).length;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-label="Notificaciones del estudiante">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      <div className="relative w-80 sm:w-96 h-full bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Bell size={18} style={{ color: '#C0392B' }} />
            <h2 className="text-sm font-semibold text-gray-800">Notificaciones</h2>
            {unreadCount > 0 && (
              <span
                data-testid="student-notif-unread-badge"
                className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded-full"
                style={{ backgroundColor: '#C0392B' }}
              >
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs text-gray-500 hover:text-gray-800 flex items-center gap-1 transition-colors"
                title="Marcar todas como leídas"
              >
                <CheckCheck size={14} />
                <span>Leídas</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar notificaciones"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-6">
              <Bell size={32} className="text-gray-200 mb-3" />
              <p className="text-sm text-gray-400">No tienes notificaciones nuevas</p>
            </div>
          ) : (
            events.map((event) => {
              const isRead = readIds.has(event.id);
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onMarkRead(event.id)}
                  data-testid={`student-notif-item-${event.id}`}
                  data-read={isRead ? 'true' : 'false'}
                  className={`w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors border-l-4 ${borderByType(event.tipo)} ${
                    isRead ? 'bg-white' : 'bg-red-50/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm font-medium leading-tight ${
                        isRead ? 'text-gray-600' : 'text-gray-900'
                      }`}
                    >
                      {event.titulo}
                    </p>
                    {!isRead && (
                      <span
                        className="mt-1 w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: '#C0392B' }}
                      />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{event.detalle}</p>
                  <p className="text-xs text-gray-400 mt-1.5">{event.fecha}</p>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default EstudianteNotificationSidebar;
