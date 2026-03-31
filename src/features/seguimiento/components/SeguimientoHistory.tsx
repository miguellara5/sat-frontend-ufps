import { useSeguimientos } from '../hooks/useSeguimiento';
import { Spinner } from '../../../components/Spinner';

interface SeguimientoHistoryProps {
  codigoEstudiante: string;
}

export const SeguimientoHistory = ({ codigoEstudiante }: SeguimientoHistoryProps) => {
  const { data: seguimientos, isLoading, error } = useSeguimientos(codigoEstudiante);

  if (isLoading) return <Spinner />;
  
  if (error) return <div className="text-red-500">Error al cargar el historial de seguimiento.</div>;

  return (
    <div className="mt-8">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Historial de Seguimiento</h3>
      <div className="space-y-4">
        {!seguimientos || seguimientos.length === 0 ? (
          <p className="text-gray-500 italic">No hay registros de seguimiento para este estudiante.</p>
        ) : (
          seguimientos.map((s) => (
            <div key={s.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-start mb-2">
                <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                  s.rol === 'psicologo' ? 'bg-purple-100 text-purple-800' : 
                  s.rol === 'tutor' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                }`}>
                  {s.rol}
                </span>
                <span className="text-xs text-gray-500">
                  {s.fechaRegistro ? new Date(s.fechaRegistro).toLocaleString() : 'Recién guardado'}
                </span>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{s.texto}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
