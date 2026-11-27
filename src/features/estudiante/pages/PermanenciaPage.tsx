import { useQuery } from '@tanstack/react-query';
import { Calendar, GraduationCap, Award, BookMarked, CheckCircle2, XCircle, History } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage, getGradeStyle } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

export const PermanenciaPage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'academic-record', codigo],
    queryFn: () => estudiantePortalService.getAcademicRecord(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const record = result?.data;

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Permanencia académica"
          subtitle="Resumen de tu trayectoria y periodos cursados"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Permanencia académica"
          subtitle={`Código: ${codigo} · Historial académico por periodo`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando registro de permanencia académica..." />
      </div>
    );
  }

  if (isError || !record) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Permanencia académica"
          subtitle={`Código: ${codigo} · Historial académico por periodo`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar tu registro de permanencia.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const estadoColor =
    record.estadoMatricula?.toUpperCase() === 'MATRICULADO' ? 'green' : 'amber';

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <RolePageHeader
        title="Permanencia académica"
        subtitle={`Código: ${record.codigo} · Trayectoria universitaria, promedio y estado por periodo`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      <EstudianteNavBar />

      {/* ── Indicadores principales ── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            <Calendar size={14} />
            Ingreso
          </div>
          <p className="text-xl font-bold text-gray-800 mt-2">
            {record.fechaIngreso ?? 'Sin dato'}
          </p>
        </Card>

        <Card className="p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            <GraduationCap size={14} />
            Estado matrícula
          </div>
          <div className="mt-2">
            <Badge color={estadoColor}>{record.estadoMatricula ?? 'Sin dato'}</Badge>
          </div>
        </Card>

        <Card className="p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            <History size={14} />
            Semestres cursados
          </div>
          <p className="text-xl font-bold text-gray-800 mt-2">
            {record.semestresCursados !== null ? record.semestresCursados : 'Sin dato'}
          </p>
        </Card>

        <Card className="p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            <Award size={14} />
            Promedio ponderado
          </div>
          <p className="text-xl font-bold text-gray-800 mt-2">
            {record.promedioPonderado !== null ? record.promedioPonderado.toFixed(2) : 'Sin dato'}
          </p>
        </Card>

        <Card className="p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wide">
            <BookMarked size={14} />
            Créditos aprobados
          </div>
          <p className="text-xl font-bold text-gray-800 mt-2">
            {record.creditosAprobados !== null ? record.creditosAprobados : 'Sin dato'}
          </p>
        </Card>
      </section>

      {/* ── Historial por periodo ── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <History size={15} />
          Historial por periodo académico
        </h2>

        {record.periodos.length === 0 ? (
          <EmptyState message="Aún no hay periodos académicos registrados en tu historial." />
        ) : (
          <Card className="border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <tr>
                    <th className="px-5 py-3">Periodo</th>
                    <th className="px-5 py-3">Estado</th>
                    <th className="px-5 py-3">Promedio</th>
                    <th className="px-5 py-3">Créditos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {record.periodos.map((p) => {
                    const isCursado = p.estado === 'CURSADO';
                    const avgStyle = getGradeStyle(p.promedio);
                    return (
                      <tr key={p.periodo} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-5 py-3.5 font-mono font-semibold text-gray-800">
                          {p.periodo}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge color={isCursado ? 'green' : 'red'}>
                            {isCursado ? (
                              <CheckCircle2 size={12} className="mr-1" />
                            ) : (
                              <XCircle size={12} className="mr-1" />
                            )}
                            {p.estado}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${avgStyle.badgeClass}`}
                          >
                            {p.promedio !== null ? p.promedio.toFixed(2) : 'Sin promedio'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-gray-700 font-medium">
                          {p.creditos !== null ? `${p.creditos} créditos` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
};

export default PermanenciaPage;
