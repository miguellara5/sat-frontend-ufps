import { useQuery } from '@tanstack/react-query';
import { Stethoscope, Brain, HeartHandshake, Lock, Calendar, UserCheck } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { MOTIVO_LABELS } from '../../psicologo/services/historiaPsicologicaService';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { formatShortDate } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

const ReadOnlyBadge = () => (
  <Badge color="gray">
    <Lock size={11} className="mr-1" />
    Solo lectura · Tu registro
  </Badge>
);

const DetailField = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-1">
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
    <p className="text-sm text-gray-800 whitespace-pre-line leading-relaxed">
      {value && value.trim() ? value : 'Sin información registrada'}
    </p>
  </div>
);

export const HistoriaMedicaEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const { data: historia, isLoading } = useQuery({
    queryKey: ['estudiante', 'medical-history', codigo],
    queryFn: () => estudiantePortalService.getMedicalHistory(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <RolePageHeader
          title="Historia médica"
          subtitle={`Código: ${codigo || 'Sin sesión'} · Consulta de tus antecedentes clínicos registrados por Bienestar`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <ReadOnlyBadge />
      </div>

      <EstudianteNavBar />

      {!codigo ? (
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      ) : isLoading ? (
        <LoadingState message="Consultando tu historia médica..." />
      ) : !historia ? (
        <EmptyState message="No tienes una historia médica registrada en este momento." />
      ) : (
        <Card className="p-6 border border-gray-100 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Stethoscope size={18} className="text-red-600" />
              Antecedentes clínicos
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
              {historia.medicoCode && (
                <span className="inline-flex items-center gap-1">
                  <UserCheck size={12} />
                  Profesional: {historia.medicoCode}
                </span>
              )}
              {historia.updatedAt && (
                <span className="inline-flex items-center gap-1">
                  <Calendar size={12} />
                  Actualizado: {formatShortDate(historia.updatedAt)}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailField label="Antecedentes patológicos" value={historia.antecedentesPatologicos} />
            <DetailField
              label="Antecedentes farmacológicos"
              value={historia.antecedentesFarmacologicos}
            />
            <DetailField label="Antecedentes quirúrgicos" value={historia.antecedentesQuirurgicos} />
            <DetailField label="Antecedentes alérgicos" value={historia.antecedentesAlergicos} />
            <DetailField label="Antecedentes traumáticos" value={historia.antecedentesTraumaticos} />
            <DetailField label="Observaciones" value={historia.observaciones} />
          </div>
        </Card>
      )}
    </div>
  );
};

export const HistoriaPsicologicaEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const { data: historias = [], isLoading } = useQuery({
    queryKey: ['estudiante', 'psychological-history', codigo],
    queryFn: () => estudiantePortalService.getPsychologicalHistory(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <RolePageHeader
          title="Historia psicológica"
          subtitle={`Código: ${codigo || 'Sin sesión'} · Consulta de tus registros de atención psicológica`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <ReadOnlyBadge />
      </div>

      <EstudianteNavBar />

      {!codigo ? (
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      ) : isLoading ? (
        <LoadingState message="Consultando tu historia psicológica..." />
      ) : historias.length === 0 ? (
        <EmptyState message="No tienes registros en tu historia psicológica en este momento." />
      ) : (
        <div className="space-y-4">
          {historias.map((item) => (
            <Card key={item.id} className="p-6 border border-gray-100 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                <div className="flex flex-wrap items-center gap-2">
                  <Brain size={17} className="text-red-600" />
                  <h2 className="text-sm font-bold text-gray-800">
                    {MOTIVO_LABELS[item.motivoConsulta] ?? item.motivoConsulta}
                  </h2>
                  {item.motivoPersonalizado && (
                    <Badge color="blue">{item.motivoPersonalizado}</Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                  {(item.psicologoName || item.psicologoCode) && (
                    <span className="inline-flex items-center gap-1">
                      <UserCheck size={12} />
                      {item.psicologoName || item.psicologoCode}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} />
                    {formatShortDate(item.fecha || item.createdAt)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DetailField label="Problemática actual" value={item.problematicaActual} />
                <DetailField label="Diagnóstico" value={item.diagnostico} />
                <DetailField label="Abordaje psicoterapéutico" value={item.abordajePsicoterapeutico} />
                <DetailField label="Pronóstico" value={item.pronostico} />
                <DetailField label="Plan de trabajo" value={item.planTrabajo} />
                <DetailField label="Observaciones" value={item.observaciones} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const HistoriaFamiliarEstudiantePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const { data: historia, isLoading } = useQuery({
    queryKey: ['estudiante', 'family-history', codigo],
    queryFn: () => estudiantePortalService.getFamilyHistory(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <RolePageHeader
          title="Historia familiar"
          subtitle={`Código: ${codigo || 'Sin sesión'} · Consulta de tu contexto familiar registrado en Bienestar`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <ReadOnlyBadge />
      </div>

      <EstudianteNavBar />

      {!codigo ? (
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      ) : isLoading ? (
        <LoadingState message="Consultando tu historia familiar..." />
      ) : !historia ? (
        <EmptyState message="No tienes una historia familiar registrada en este momento." />
      ) : (
        <Card className="p-6 border border-gray-100 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <HeartHandshake size={18} className="text-red-600" />
              Contexto familiar
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
              {historia.psicologoCode && (
                <span className="inline-flex items-center gap-1">
                  <UserCheck size={12} />
                  Profesional: {historia.psicologoCode}
                </span>
              )}
              {historia.updatedAt && (
                <span className="inline-flex items-center gap-1">
                  <Calendar size={12} />
                  Actualizado: {formatShortDate(historia.updatedAt)}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DetailField label="Composición familiar" value={historia.composicionFamiliar} />
            <DetailField label="Relaciones familiares" value={historia.relacionesFamiliares} />
            <DetailField label="Antecedentes relevantes" value={historia.antecedentesRelevantes} />
            <DetailField label="Observaciones" value={historia.observaciones} />
          </div>
        </Card>
      )}
    </div>
  );
};
