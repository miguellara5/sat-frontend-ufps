import { useParams, Link } from 'react-router-dom';
import { useAlerta } from '../hooks/useAlertas';
import { Semaphore } from '../components/Semaphore';
import { nivelRiesgoFromCodigo } from '../utils/nivelRiesgo';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState }   from '../../../components/feedback/ErrorState';
import { PageHeader }   from '../../../components/layout/PageHeader';
import { DetailRow }    from '../../../components/layout/DetailRow';
import { Card }         from '../../../components/ui/Card';
import { Button }       from '../../../components/ui/Button';
import { SeguimientoHistory } from '../../seguimiento/components/SeguimientoHistory';
import { ChevronLeft } from 'lucide-react';

export const AlertaDetallePage = () => {
  const { id: codigo } = useParams<{ id: string }>();
  const { data: alerta, isLoading, isError, refetch } = useAlerta(codigo || '');

  if (isLoading) return <LoadingState message="Cargando información del estudiante..." />;
  if (isError || !alerta) return (
    <div className="space-y-4">
      <ErrorState
        message="No se pudo cargar la información del estudiante en riesgo."
        onRetry={refetch}
      />
      <Link to="/alertas" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">
        <ChevronLeft size={16} /> Volver al listado
      </Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Link
          to="/alertas"
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          <ChevronLeft size={16} />
          Volver a Alertas
        </Link>
      </div>

      <PageHeader
        title="Perfil del Estudiante en Riesgo"
        subtitle="Información académica y de contacto — AC012"
        action={
          <Button
            variant="primary"
            leftIcon={null}
            onClick={() => window.location.href = `/seguimiento/nuevo?estudianteId=${alerta.codigo}`}
          >
            Registrar Seguimiento
          </Button>
        }
      />

      <Card>
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-base font-semibold text-gray-900">Datos del estudiante</h3>
        </div>
        <dl className="sm:divide-y sm:divide-gray-200">
          <DetailRow
            label="Nombre Completo"
            value={`${alerta.primerNombre} ${alerta.segundoNombre} ${alerta.primerApellido} ${alerta.segundoApellido}`}
          />
          <DetailRow label="Código Estudiantil"      value={alerta.codigo} />
          <DetailRow label="Documento de Identidad"  value={alerta.documento} />
          <DetailRow label="Correo Institucional"    value={alerta.correo} />
          <DetailRow label="Programa Académico"      value={alerta.programa} />
          <DetailRow
            label="Riesgo Identificado"
            value={
              <div className="flex items-center gap-2">
                <Semaphore nivel={nivelRiesgoFromCodigo(alerta.codigo)} />
                <span className="font-semibold text-red-600">AC012 - Introducción a la Vida Universitaria</span>
              </div>
            }
          />
        </dl>
      </Card>

      <SeguimientoHistory codigoEstudiante={alerta.codigo} />
    </div>
  );
};

export default AlertaDetallePage;
