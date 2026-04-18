import { Link } from 'react-router-dom';
import type { Alerta } from '../types/index';
import { Semaphore } from './Semaphore';
import { Badge }     from '../../../components/ui/Badge';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { nivelRiesgoFromCodigo } from '../utils/nivelRiesgo';

interface AlertasTableProps {
  alertas: Alerta[];
}

export const AlertasTable = ({ alertas }: AlertasTableProps) => (
  <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          {['Código', 'Estudiante', 'Programa', 'Módulo AC012', 'Riesgo', 'Acciones'].map((col, i) => (
            <th
              key={col}
              className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${i === 5 ? 'text-right' : 'text-left'}`}
            >
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {alertas.length === 0 ? (
          <tr>
            <td colSpan={6}>
              <EmptyState message="No hay alertas disponibles para los filtros seleccionados." />
            </td>
          </tr>
        ) : (
          alertas.map((alerta) => (
            <tr key={alerta.codigo} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {alerta.codigo}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {alerta.primerNombre} {alerta.primerApellido}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {alerta.programa}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                <Badge color={alerta.moduloAcu012 === 'S' ? 'green' : 'red'}>
                  {alerta.moduloAcu012}
                </Badge>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <Semaphore nivel={nivelRiesgoFromCodigo(alerta.codigo)} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                <Link to={`/alertas/${alerta.codigo}`} className="text-gray-600 hover:text-gray-900 font-semibold">
                  Detalle
                </Link>
                <Link to={`/seguimiento/nuevo?estudianteId=${alerta.codigo}`} className="text-blue-600 hover:text-blue-900 font-semibold">
                  Seguimiento
                </Link>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default AlertasTable;
