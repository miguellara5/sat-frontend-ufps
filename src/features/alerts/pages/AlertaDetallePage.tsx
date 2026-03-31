import { useParams, Link } from 'react-router-dom';
import { useAlerta } from '../hooks/useAlertas';
import { Semaphore } from '../components/Semaphore';
import { nivelRiesgoFromCodigo } from '../utils/nivelRiesgo';
import { Spinner } from '../../../components/Spinner';
import { SeguimientoHistory } from '../../seguimiento/components/SeguimientoHistory';

export const AlertaDetallePage = () => {
  const { id: codigo } = useParams<{ id: string }>();
  const { data: alerta, isLoading, isError } = useAlerta(codigo || '');

  if (isLoading) return (
    <div className="flex justify-center items-center h-64">
      <Spinner />
    </div>
  );
  
  if (isError || !alerta) {
    return (
      <div className="p-4 max-w-3xl mx-auto">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded shadow-sm">
          <p className="text-sm text-red-700">No se pudo cargar la información del estudiante en riesgo.</p>
        </div>
        <Link to="/alertas" className="mt-4 inline-block text-blue-600 hover:underline">
          Volver al listado
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6">
      <header>
        <nav>
          <Link to="/alertas" className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver a Alertas
          </Link>
        </nav>
      </header>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Perfil del Estudiante en Riesgo (AC012)
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Información académica y de contacto.
            </p>
          </div>
          <Link
            to={`/seguimiento/nuevo?estudianteId=${alerta.codigo}`}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
          >
            Registrar Seguimiento
          </Link>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
          <dl className="sm:divide-y sm:divide-gray-200">
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Nombre Completo</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {alerta.primerNombre} {alerta.segundoNombre} {alerta.primerApellido} {alerta.segundoApellido}
              </dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Código Estudiantil</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{alerta.codigo}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Documento de Identidad</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{alerta.documento}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Correo Institucional</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{alerta.correo}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Programa Académico</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{alerta.programa}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Riesgo Identificado</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 flex items-center gap-2">
                <Semaphore nivel={nivelRiesgoFromCodigo(alerta.codigo)} />
                <span className="font-semibold text-red-600">AC012 - Introducción a la Vida Universitaria</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <SeguimientoHistory codigoEstudiante={alerta.codigo} />
    </div>
  );
};

export default AlertaDetallePage;
