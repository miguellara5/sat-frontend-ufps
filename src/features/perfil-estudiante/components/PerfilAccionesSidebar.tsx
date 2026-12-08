import {
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  Send,
  UserPlus,
} from 'lucide-react';
import type { StudentApplicationItem } from '../../estudiante/types/estudianteTypes';
import {
  formatApplicationService,
  formatApplicationStageLabel,
} from '../../estudiante/utils/estudianteUtils';

export type PerfilTab = 'resumen' | 'academico' | 'riesgo' | 'seguimiento' | 'historias';

export interface PerfilAccionesSidebarProps {
  rol: string;
  activeTab: PerfilTab;
  onSelectTab: (tab: PerfilTab) => void;
  activeApplication: StudentApplicationItem | null;
  canPostular: boolean;
  alreadyPostulated: boolean;
  canEnviarProfesional: boolean;
  canAgendarCita: boolean;
  canMarcarAtendido: boolean;
  onPostular: () => void;
  onEnviarProfesional: () => void;
  onAgendarCita: () => void;
  onMarcarAtendido: () => void;
  onRegistrarBitacora: () => void;
}

export const PerfilAccionesSidebar = ({
  rol,
  activeTab,
  onSelectTab,
  activeApplication,
  canPostular,
  alreadyPostulated,
  canEnviarProfesional,
  canAgendarCita,
  canMarcarAtendido,
  onPostular,
  onEnviarProfesional,
  onAgendarCita,
  onMarcarAtendido,
  onRegistrarBitacora,
}: PerfilAccionesSidebarProps) => {
  const isPsicologo = rol === 'PSICOLOGO';

  const navItems: Array<{ id: PerfilTab; label: string }> = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'academico', label: 'Académico' },
    { id: 'riesgo', label: 'Riesgo' },
    { id: 'seguimiento', label: 'Seguimiento' },
    ...(isPsicologo ? [{ id: 'historias' as const, label: 'Historias' }] : []),
  ];

  return (
    <aside className="w-full lg:w-72 shrink-0" data-testid="acciones-gestion-panel">
      <div className="bg-red-50 rounded-2xl border border-red-100 p-5 lg:sticky lg:top-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800">Acciones de Gestión</h3>

        {activeApplication && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 flex items-start gap-2 text-amber-800">
            <Clock size={15} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-tight">
                {formatApplicationStageLabel(activeApplication)}
              </p>
              <p className="text-xs mt-0.5 opacity-80">
                {formatApplicationService(activeApplication.servicio)}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {canPostular && (
            <button
              type="button"
              onClick={onPostular}
              disabled={alreadyPostulated}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#C0392B' }}
            >
              <UserPlus size={16} />
              {alreadyPostulated ? 'Ya postulado' : 'Postular'}
            </button>
          )}

          {canEnviarProfesional && (
            <button
              type="button"
              onClick={onEnviarProfesional}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors"
              style={{ backgroundColor: '#C0392B' }}
            >
              <Send size={15} />
              Enviar al profesional
            </button>
          )}

          {canAgendarCita && (
            <button
              type="button"
              onClick={onAgendarCita}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors"
              style={{ backgroundColor: '#C0392B' }}
            >
              <CalendarPlus size={15} />
              Agendar cita
            </button>
          )}

          {canMarcarAtendido && (
            <button
              type="button"
              onClick={onMarcarAtendido}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors"
              style={{ backgroundColor: '#C0392B' }}
            >
              <CheckCircle2 size={15} />
              Marcar atendido
            </button>
          )}

          <button
            type="button"
            onClick={onRegistrarBitacora}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-red-200 bg-white text-sm font-semibold text-gray-700 hover:bg-red-100/50 transition-colors"
          >
            <BookOpen size={15} style={{ color: '#C0392B' }} />
            Registrar en bitácora
          </button>
        </div>

        <div className="pt-1 border-t border-red-100">
          {navItems
            .filter((item) => item.id !== activeTab)
            .map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="w-full flex items-center justify-between py-2.5 px-1 border-b border-red-100 last:border-0 text-sm text-gray-700 hover:text-red-700 transition-colors group"
              >
                <span>{item.label}</span>
                <ChevronRight
                  size={15}
                  className="text-gray-400 group-hover:text-red-600 transition-colors"
                />
              </button>
            ))}
        </div>
      </div>
    </aside>
  );
};

export default PerfilAccionesSidebar;
