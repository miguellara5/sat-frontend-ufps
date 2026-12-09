import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  UserCircle,
  Mail,
  Phone,
  MapPin,
  Save,
  RotateCcw,
  GraduationCap,
  IdCard,
  Clock,
  Lock,
  Printer,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { InputField } from '../../../components/ui/InputField';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { useStudentCode } from '../hooks/useStudentCode';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { ContactUpdatePayload } from '../types/estudianteTypes';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';
import { CambiarContrasenaCard } from '../components/CambiarContrasenaCard';

const PHONE_REGEX = /^[0-9]{7,10}$/;

const contactFormSchema = z
  .object({
    telefono: z
      .string()
      .trim()
      .refine((v) => v === '' || PHONE_REGEX.test(v), {
        message: 'El teléfono debe tener entre 7 y 10 dígitos numéricos.',
      }),
    direccion: z
      .string()
      .trim()
      .refine((v) => v === '' || (v.length >= 5 && v.length <= 120), {
        message: 'La dirección debe tener entre 5 y 120 caracteres.',
      }),
  })
  .superRefine((values, ctx) => {
    const hasAnyField = values.telefono.length > 0 || values.direccion.length > 0;
    if (!hasAnyField) {
      ctx.addIssue({
        code: 'custom',
        path: ['telefono'],
        message: 'Ingresa al menos teléfono o dirección para actualizar.',
      });
    }
  });

type ContactFormValues = z.infer<typeof contactFormSchema>;

function formatFullName(
  primerNombre: string,
  segundoNombre: string | null,
  primerApellido: string,
  segundoApellido: string | null,
): string {
  return [primerNombre, segundoNombre, primerApellido, segundoApellido]
    .filter((part) => Boolean(part && part.trim()))
    .join(' ');
}

function formatUpdatedAt(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

export const DatosPersonalesPage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = useStudentCode();
  const queryClient = useQueryClient();

  const [submitFeedback, setSubmitFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'personal-info', codigo],
    queryFn: () => estudiantePortalService.getPersonalInfo(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const info = result?.data;

  const { data: academicSummaryData } = useQuery({
    queryKey: ['estudiante', 'profile-academic-summary', codigo],
    queryFn: async () => {
      const [recordRes, coursesRes, riskRes] = await Promise.allSettled([
        estudiantePortalService.getAcademicRecord(codigo),
        estudiantePortalService.getCourses(codigo),
        estudiantePortalService.getRiskOverview(codigo),
      ]);
      const record = recordRes.status === 'fulfilled' ? recordRes.value.data : null;
      const courses = coursesRes.status === 'fulfilled' ? coursesRes.value.data : [];
      const risk = riskRes.status === 'fulfilled' ? riskRes.value.data : null;
      const creditsFromCourses = courses.reduce((sum, c) => sum + (c.creditos || 0), 0);
      return {
        estadoMatricula: record?.estadoMatricula ?? null,
        promedio: risk?.promedioSnapshot ?? record?.promedioPonderado ?? null,
        creditosAprobados:
          record?.creditosAprobados ?? (creditsFromCourses > 0 ? creditsFromCourses : null),
        semestresCursados: record?.semestresCursados ?? null,
        materiasInscritas: courses.length,
        fechaIngreso: record?.fechaIngreso ?? null,
      };
    },
    enabled: Boolean(codigo) && Boolean(info),
    retry: false,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      telefono: '',
      direccion: '',
    },
  });

  useEffect(() => {
    if (!info) return;
    reset({
      telefono: info.telefono ?? '',
      direccion: info.direccion ?? '',
    });
  }, [info, reset]);

  const mutation = useMutation({
    mutationFn: (payload: ContactUpdatePayload) =>
      estudiantePortalService.updatePersonalInfo(codigo, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['estudiante', 'personal-info', codigo], {
        data: updated,
        isDemo: false,
      });
      void queryClient.invalidateQueries({ queryKey: ['estudiante', 'dossier', codigo] });
      setSubmitFeedback({
        type: 'success',
        message: 'Tus datos de contacto se actualizaron correctamente.',
      });
    },
    onError: (err: unknown) => {
      setSubmitFeedback({
        type: 'error',
        message: extractApiErrorMessage(
          err,
          'No se pudieron guardar los cambios. Intenta nuevamente.',
        ),
      });
    },
  });

  const onSubmit = (values: ContactFormValues) => {
    setSubmitFeedback(null);
    const payload: ContactUpdatePayload = {};
    if (values.telefono) payload.telefono = values.telefono;
    if (values.direccion) payload.direccion = values.direccion;
    mutation.mutate(payload);
  };

  const handleReset = () => {
    if (!info) return;
    setSubmitFeedback(null);
    reset({
      telefono: info.telefono ?? '',
      direccion: info.direccion ?? '',
    });
  };

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <RolePageHeader
          title="Mis datos"
          subtitle="Información institucional y datos de contacto"
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EmptyState message="No se encontró un código de estudiante en la sesión actual." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <RolePageHeader
          title="Mis datos"
          subtitle={`Código: ${codigo} · Información institucional y contacto`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <LoadingState message="Cargando datos personales..." />
      </div>
    );
  }

  if (isError || !info) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <RolePageHeader
          title="Mis datos"
          subtitle={`Código: ${codigo} · Información institucional y contacto`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudieron cargar tus datos personales.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const fullName =
    formatFullName(
      info.primerNombre,
      info.segundoNombre,
      info.primerApellido,
      info.segundoApellido,
    ) || user?.nombre || info.codigo;

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const updatedLabel = formatUpdatedAt(info.actualizadoEn);
  const canEdit = info.edicionDisponible;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <RolePageHeader
          title="Mis datos"
          subtitle={`Código: ${info.codigo} · Consulta tu perfil institucional y actualiza teléfono y dirección`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <Link
          to="/estudiante/expediente"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold hover:bg-red-100 transition-colors shrink-0"
          style={{ color: '#C0392B' }}
        >
          <Printer size={15} />
          <span>Ver expediente consolidado</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <EstudianteNavBar />

      {/* ── Información institucional del SIA (solo lectura) ── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <UserCircle size={15} />
          Información institucional (SIA)
        </h2>

        <Card className="p-6 border border-gray-100 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0 select-none"
              style={{ backgroundColor: '#C0392B' }}
            >
              {initials || <UserCircle size={32} />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-gray-800 truncate">{fullName}</h3>
                <Badge color="gray">
                  <Lock size={11} className="mr-1" />
                  Solo lectura · SIA
                </Badge>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {info.programa || 'Programa pendiente de sincronización con SIA'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 mt-5 border-t border-gray-100">
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                Código estudiantil
              </p>
              <div className="flex items-center gap-2 text-sm font-medium text-gray-800 font-mono">
                <IdCard size={14} className="text-gray-400 shrink-0" />
                <span>{info.codigo}</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                Documento de identidad
              </p>
              <p className="text-sm font-medium text-gray-800 font-mono">
                {info.documento || 'No registrado'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                Correo institucional
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-800 break-all">
                <Mail size={14} className="text-gray-400 shrink-0" />
                <span>{info.correo || 'No registrado'}</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                Programa académico{info.semestre ? ' y semestre' : ''}
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-800">
                <GraduationCap size={14} className="text-gray-400 shrink-0" />
                <span>
                  {info.programa || 'No registrado'}
                  {info.semestre ? ` · Semestre ${info.semestre}` : ''}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* ── Resumen académico del perfil (sin duplicar datos personales) ── */}
      {academicSummaryData && (
        <section data-testid="academic-profile-summary">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
              <BookOpen size={15} />
              Resumen académico del perfil
            </h2>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <Link
                to="/estudiante/perfil-academico"
                className="text-red-700 hover:underline inline-flex items-center gap-1"
              >
                <span>Ver materias</span>
                <ArrowRight size={12} />
              </Link>
              <Link
                to="/estudiante/permanencia"
                className="text-gray-600 hover:text-gray-900 hover:underline inline-flex items-center gap-1"
              >
                <span>Permanencia</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          <Card className="p-5 border border-gray-100 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-xl bg-gray-50 border border-gray-100 p-3.5">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  Estado matrícula
                </p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {academicSummaryData.estadoMatricula && academicSummaryData.estadoMatricula.toLowerCase() !== 'no proporcionado'
                    ? academicSummaryData.estadoMatricula
                    : 'Sin dato'}
                </p>
              </div>
              <div className="rounded-xl bg-gray-50 border border-gray-100 p-3.5">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  Promedio ponderado
                </p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {academicSummaryData.promedio !== null
                    ? academicSummaryData.promedio.toFixed(2)
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-gray-50 border border-gray-100 p-3.5">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  Créditos aprobados
                </p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {academicSummaryData.creditosAprobados !== null
                    ? academicSummaryData.creditosAprobados
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-gray-50 border border-gray-100 p-3.5">
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                  Materias inscritas
                </p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {academicSummaryData.materiasInscritas}
                </p>
              </div>
            </div>
            {(academicSummaryData.fechaIngreso || academicSummaryData.semestresCursados !== null) && (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-gray-500 pt-3 mt-4 border-t border-gray-100">
                {academicSummaryData.fechaIngreso && (
                  <span>
                    Fecha de ingreso:{' '}
                    <strong className="text-gray-700">{academicSummaryData.fechaIngreso}</strong>
                  </span>
                )}
                {academicSummaryData.semestresCursados !== null && (
                  <span>
                    Semestres cursados:{' '}
                    <strong className="text-gray-700">{academicSummaryData.semestresCursados}</strong>
                  </span>
                )}
              </div>
            )}
          </Card>
        </section>
      )}

      {/* ── Datos de contacto editables (solo teléfono y dirección) ── */}
      <section>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <Phone size={15} />
            Datos de contacto
          </h2>
          {updatedLabel && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Clock size={12} />
              Última actualización: {updatedLabel}
            </span>
          )}
        </div>

        <Card className="p-6 border border-gray-100 shadow-sm space-y-5">
          {!canEdit && (
            <Alert
              variant="info"
              title="Consulta de datos de contacto"
              message="Por el momento la edición de teléfono y dirección no está disponible. Puedes consultar la información registrada."
            />
          )}

          {submitFeedback && (
            <Alert
              variant={submitFeedback.type}
              title={submitFeedback.type === 'success' ? 'Cambios guardados' : 'Error al actualizar'}
              message={submitFeedback.message}
            />
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                id="telefono"
                label="Teléfono"
                placeholder="Ej. 3151234567"
                icon={<Phone size={15} />}
                disabled={!canEdit || mutation.isPending}
                error={errors.telefono?.message}
                hasError={Boolean(errors.telefono)}
                {...register('telefono')}
              />

              <InputField
                id="direccion"
                label="Dirección de residencia"
                placeholder="Ej. Av. Gran Colombia No. 12E-96"
                icon={<MapPin size={15} />}
                disabled={!canEdit || mutation.isPending}
                error={errors.direccion?.message}
                hasError={Boolean(errors.direccion)}
                {...register('direccion')}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-gray-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleReset}
                disabled={!canEdit || !isDirty || mutation.isPending}
                leftIcon={<RotateCcw size={15} />}
              >
                Restablecer
              </Button>
              <Button
                type="submit"
                variant="danger"
                size="md"
                isLoading={mutation.isPending}
                disabled={!canEdit}
                leftIcon={<Save size={15} />}
              >
                Guardar cambios
              </Button>
            </div>
          </form>
        </Card>
      </section>

      {/* ── Cambio de contraseña reutilizando perfilService ── */}
      <CambiarContrasenaCard />
    </div>
  );
};

export default DatosPersonalesPage;
