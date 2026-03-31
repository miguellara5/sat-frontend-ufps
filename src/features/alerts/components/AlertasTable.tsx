import type { Alerta } from '../types/index';
import { Semaphore } from './Semaphore';
import { nivelRiesgoFromCodigo } from '../utils/nivelRiesgo';
import { Link } from 'react-router-dom';

interface AlertasTableProps {
  alertas: Alerta[];
}

export const AlertasTable = ({ alertas }: AlertasTableProps) => {
  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estudiante</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Programa</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Módulo AC012</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Riesgo</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {alertas.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-10 text-center text-gray-500 italic">No hay alertas disponibles</td>
            </tr>
          ) : (
            alertas.map((alerta) => (
              <tr key={alerta.codigo} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{alerta.codigo}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {alerta.primerNombre} {alerta.primerApellido}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alerta.programa}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-500">
                  <span className={`px-2 py-1 rounded-full text-xs ${alerta.moduloAcu012 === 'S' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {alerta.moduloAcu012}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <Semaphore nivel={nivelRiesgoFromCodigo(alerta.codigo)} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                  <Link 
                    to={`/alertas/${alerta.codigo}`}
                    className="text-gray-600 hover:text-gray-900 font-semibold"
                  >
                    Detalle
                  </Link>
                  <Link 
                    to={`/seguimiento/nuevo?estudianteId=${alerta.codigo}`}
                    className="text-blue-600 hover:text-blue-900 font-semibold"
                  >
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
};

export default AlertasTable;
