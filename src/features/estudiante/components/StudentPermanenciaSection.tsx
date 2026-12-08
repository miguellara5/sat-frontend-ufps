import {
  Award,
  BookMarked,
  Calendar,
  CheckCircle2,
  GraduationCap,
  History,
  XCircle,
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { EmptyState } from '../../../components/feedback/EmptyState';
import type { AcademicRecord } from '../types/estudianteTypes';
import { getGradeStyle } from '../utils/estudianteUtils';

export interface StudentPermanenciaSectionProps {
  record: AcademicRecord;
  emptyPeriodsMessage?: string;
}

export const StudentPermanenciaSection = ({
  record,
  emptyPeriodsMessage = 'Aún no hay periodos académicos registrados en el historial.',
}: StudentPermanenciaSectionProps) => {
  const estadoColor =
    record.estadoMatricula?.toUpperCase() === 'MATRICULADO' ? 'green' : 'amber';

  return (
    <div className="space-y-6">
      {/* Indicadores principales */}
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

      {/* Historial por periodo */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <History size={15} />
          Historial por periodo académico
        </h2>

        {record.periodos.length === 0 ? (
          <EmptyState message={emptyPeriodsMessage} />
        ) : (
          <Card className="border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  <tr>
                    <th className="px-4 sm:px-5 py-3">Periodo</th>
                    <th className="px-4 sm:px-5 py-3">Estado</th>
                    <th className="px-4 sm:px-5 py-3">Promedio</th>
                    <th className="px-4 sm:px-5 py-3">Créditos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {record.periodos.map((p) => {
                    const isCursado = p.estado === 'CURSADO';
                    const avgStyle = getGradeStyle(p.promedio);
                    return (
                      <tr key={p.periodo} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-4 sm:px-5 py-3.5 font-mono font-semibold text-gray-800">
                          {p.periodo}
                        </td>
                        <td className="px-4 sm:px-5 py-3.5">
                          <Badge color={isCursado ? 'green' : 'red'}>
                            {isCursado ? (
                              <CheckCircle2 size={12} className="mr-1" />
                            ) : (
                              <XCircle size={12} className="mr-1" />
                            )}
                            {p.estado}
                          </Badge>
                        </td>
                        <td className="px-4 sm:px-5 py-3.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${avgStyle.badgeClass}`}
                          >
                            {p.promedio !== null ? p.promedio.toFixed(2) : 'Sin promedio'}
                          </span>
                        </td>
                        <td className="px-4 sm:px-5 py-3.5 text-gray-700 font-medium">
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

export default StudentPermanenciaSection;
