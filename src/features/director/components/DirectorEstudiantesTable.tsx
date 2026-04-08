import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { EstudianteMateria, NivelRiesgo } from '../../materias/types';
import { Badge } from '../../../components/ui/Badge';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import type { BadgeColor } from '../../../components/ui/Badge';

const RIESGO_COLOR: Record<NonNullable<NivelRiesgo>, BadgeColor> = {
  'Crítico':  'red',
  'Moderado': 'amber',
  'Leve':     'blue',
  'AC012':    'purple',
};

interface Props {
  estudiantes: EstudianteMateria[];
  materiaId: string;
}

export const DirectorEstudiantesTable = ({ estudiantes, materiaId }: Props) => {
  const postulaciones = usePostulacionesStore((s) => s.postulaciones);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">Estudiantes ({estudiantes.length})</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wide">
              <th className="px-6 py-3 text-left">Estudiante</th>
              <th className="px-6 py-3 text-left">Código</th>
              <th className="px-6 py-3 text-left">Nivel de riesgo</th>
              <th className="px-6 py-3 text-left">Postulación</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {estudiantes.map((e) => {
              const postulacion = postulaciones.find((p) => p.estudianteId === e.id && p.materiaId === materiaId);
              const ESTADO_COLOR: Record<string, BadgeColor> = { PENDIENTE: 'amber', APROBADA: 'green', RECHAZADA: 'red' };

              return (
                <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-800">
                    {e.apellidos}, {e.nombres}
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-mono text-xs">{e.codigo}</td>
                  <td className="px-6 py-4">
                    {e.nivelRiesgo ? (
                      <Badge color={RIESGO_COLOR[e.nivelRiesgo]}>{e.nivelRiesgo}</Badge>
                    ) : (
                      <span className="text-gray-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {postulacion ? (
                      <Badge color={ESTADO_COLOR[postulacion.estado] ?? 'gray'}>{postulacion.estado}</Badge>
                    ) : (
                      <span className="text-gray-400 text-xs">Sin postulación</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/director/materias/${materiaId}/estudiante/${e.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-600 transition-colors"
                    >
                      Ver <ChevronRight size={14} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DirectorEstudiantesTable;
