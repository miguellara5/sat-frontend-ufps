import { useMemo } from 'react';
import { X, Bell, CheckCheck } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { usePostulacionesStore } from '../../store/postulacionesStore';
import type { Notificacion } from '../../store/postulacionesStore';

interface NotificationSidebarProps {
  onClose: () => void;
}

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const m = Math.floor(diff / 60_000);
  if (m < 1)  return 'Ahora';
  if (m < 60) return `Hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Hace ${h} h`;
  return `Hace ${Math.floor(h / 24)} días`;
}

function tipoColor(tipo: Notificacion['tipo']): string {
  if (tipo === 'postulacion_aprobada')  return 'border-l-green-400';
  if (tipo === 'postulacion_rechazada') return 'border-l-red-400';
  if (tipo === 'postulacion_director')  return 'border-l-green-400';
  return 'border-l-amber-400';
}

export const NotificationSidebar = ({ onClose }: NotificationSidebarProps) => {
  const user               = useAuthStore((s) => s.user);
  const marcarNotifLeida   = usePostulacionesStore((s) => s.marcarNotifLeida);
  const marcarTodasLeidas  = usePostulacionesStore((s) => s.marcarTodasLeidas);

  const rol         = (user?.rol ?? '') as 'JEFE_DE_PLAN' | 'DOCENTE';
  const paraUsuario = rol === 'DOCENTE' ? user?.username : undefined;

  // Seleccionar el array crudo (referencia estable) y derivar con useMemo
  const allNotifs = usePostulacionesStore((s) => s.notificaciones);
  const notifs = useMemo(() =>
    allNotifs
      .filter((n) => {
        if (n.paraRol !== rol) return false;
        if (rol === 'DOCENTE' && paraUsuario) return n.paraUsuario === paraUsuario;
        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp),
    [allNotifs, rol, paraUsuario]
  );

  const unread = notifs.filter((n) => !n.leida).length;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      <div className="relative w-80 h-full bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Bell size={18} style={{ color: '#C0392B' }} />
            <h2 className="text-sm font-semibold text-gray-800">Notificaciones</h2>
            {unread > 0 && (
              <span className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded-full" style={{ backgroundColor: '#C0392B' }}>
                {unread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={() => marcarTodasLeidas(rol, paraUsuario)}
                className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors"
                title="Marcar todas como leídas"
              >
                <CheckCheck size={14} />
              </button>
            )}
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {notifs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-6">
              <Bell size={32} className="text-gray-200 mb-3" />
              <p className="text-sm text-gray-400">No tienes notificaciones aún</p>
            </div>
          ) : (
            notifs.map((n) => (
              <button
                key={n.id}
                onClick={() => marcarNotifLeida(n.id)}
                className={`w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors border-l-4 ${tipoColor(n.tipo)} ${!n.leida ? 'bg-red-50/40' : 'bg-white'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium leading-tight ${n.leida ? 'text-gray-600' : 'text-gray-900'}`}>
                    {n.titulo}
                  </p>
                  {!n.leida && (
                    <span className="mt-1 w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: '#C0392B' }} />
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{n.mensaje}</p>
                <p className="text-xs text-gray-400 mt-1.5">{timeAgo(n.timestamp)}</p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationSidebar;
