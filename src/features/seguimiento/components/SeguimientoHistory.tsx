import { useSeguimientos } from '../hooks/useSeguimiento';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState }   from '../../../components/feedback/ErrorState';
import { EmptyState }   from '../../../components/feedback/EmptyState';
import { Badge }        from '../../../components/ui/Badge';
import { Card }         from '../../../components/ui/Card';
import type { BadgeColor } from '../../../components/ui/Badge';
import type { RolSeguimiento } from '../types';

interface SeguimientoHistoryProps {
  codigoEstudiante: string;
}

const rolColor: Record<RolSeguimiento, BadgeColor> = {
  psicologo:    'purple',
  tutor:        'blue',
  coordinador:  'green',
};

export const SeguimientoHistory = ({ codigoEstudiante }: SeguimientoHistoryProps) => {
  const { data: seguimientos, isLoading, error } = useSeguimientos(codigoEstudiante);

  if (isLoading) return <LoadingState message="Cargando historial..." />;
  if (error)     return <ErrorState message="Error al cargar el historial de seguimiento." />;

  return (
    <Card className="overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Historial de Seguimiento</h3>
      </div>

      <div className="p-6">
        {!seguimientos || seguimientos.length === 0 ? (
          <EmptyState message="No hay registros de seguimiento para este estudiante." />
        ) : (
          <div className="space-y-4">
            {seguimientos.map((s) => (
              <div key={s.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <Badge color={rolColor[s.rol]}>{s.rol}</Badge>
                  <span className="text-xs text-gray-500">
                    {s.fechaRegistro
                      ? new Date(s.fechaRegistro).toLocaleString('es-CO')
                      : 'Recién guardado'}
                  </span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{s.texto}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

export default SeguimientoHistory;
