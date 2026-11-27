import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  UserCircle,
  Mail,
  Phone,
  MapPin,
  ShieldAlert,
  Save,
  RotateCcw,
  GraduationCap,
  IdCard,
  Clock,
  Lock,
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
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { estudiantePortalService } from '../services/estudiantePortalService';
import type { ContactUpdatePayload } from '../types/estudianteTypes';
import { extractApiErrorMessage } from '../utils/estudianteUtils';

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
    correoPersonal: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || (v.length <= 120 && z.email().safeParse(v).success),
        {
          message: 'Ingresa un correo electrónico personal válido.',
        },
      ),
    contactoEmergenciaNombre: z.string().trim(),
    contactoEmergenciaTelefono: z.string().trim(),
  })
  .superRefine((values, ctx) => {
    const hasNombre = values.contactoEmergenciaNombre.length > 0;
    const hasTelefono = values.contactoEmergenciaTelefono.length > 0;

    if (hasNombre || hasTelefono) {
      if (values.contactoEmergenciaNombre.length < 3 || values.contactoEmergenciaNombre.length > 80) {
        ctx.addIssue({
          code: 'custom',
          path: ['contactoEmergenciaNombre'],
          message: 'El nombre del contacto debe tener entre 3 y 80 caracteres.',
        });
      }
      if (!PHONE_REGEX.test(values.contactoEmergenciaTelefono)) {
        ctx.addIssue({
          code: 'custom',
          path: ['contactoEmergenciaTelefono'],
          message: 'El teléfono de emergencia debe tener entre 7 y 10 dígitos numéricos.',
        });
      }
    }

    const hasAnyField =
      values.telefono.length > 0 ||
      values.direccion.length > 0 ||
      values.correoPersonal.length > 0 ||
      hasNombre ||
      hasTelefono;

    if (!hasAnyField) {
      ctx.addIssue({
        code: 'custom',
        path: ['telefono'],
        message: 'Ingresa al menos un campo de contacto para actualizar.',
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
  const codigo = user?.username ?? '';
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
    queryFn: () =>
      estudiantePortalService.getPersonalInfo(codigo, {
        nombre: user?.nombre,
        email: user?.email,
        username: user?.username,
      }),
    enabled: Boolean(codigo),
    retry: false,
  });

  const info = result?.data;
  const isDemo = result?.isDemo ?? false;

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
      correoPersonal: '',
      contactoEmergenciaNombre: '',
      contactoEmergenciaTelefono: '',
    },
  });

  useEffect(() => {
    if (!info) return;
    reset({
      telefono: info.telefono ?? '',
      direccion: info.direccion ?? '',
      correoPersonal: info.correoPersonal ?? '',
      contactoEmergenciaNombre: info.contactoEmergencia?.nombre ?? '',
      contactoEmergenciaTelefono: info.contactoEmergencia?.telefono ?? '',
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
    if (values.correoPersonal) payload.correoPersonal = values.correoPersonal;
    if (values.contactoEmergenciaNombre && values.contactoEmergenciaTelefono) {
      payload.contactoEmergencia = {
        nombre: values.contactoEmergenciaNombre,
        telefono: values.contactoEmergenciaTelefono,
      };
    }
    mutation.mutate(payload);
  };

  const handleReset = () => {
    if (!info) return;
    setSubmitFeedback(null);
    reset({
      telefono: info.telefono ?? '',
      direccion: info.direccion ?? '',
      correoPersonal: info.correoPersonal ?? '',
      contactoEmergenciaNombre: info.contactoEmergencia?.nombre ?? '',
      contactoEmergenciaTelefono: info.contactoEmergencia?.telefono ?? '',
    });
  };

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <RolePageHeader
          title="Datos personales"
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
          title="Datos personales"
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
          title="Datos personales"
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
      <RolePageHeader
        title="Datos personales"
        subtitle={`Código: ${info.codigo} · Consulta tu perfil del SIA y actualiza tus medios de contacto`}
        backTo="/estudiante"
        backLabel="Volver a mi estado"
      />

      {isDemo && (
        <DemoNoticeBanner detail="Se muestran datos de contacto de demostración porque el servicio de edición aún no está desplegado en este entorno." />
      )}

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
                Programa académico y semestre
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

      {/* ── Datos de contacto editables ── */}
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
              title="Edición no habilitada"
              message="La actualización de datos de contacto está desactivada en este entorno. Los campos se muestran en modo consulta."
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
                id="correoPersonal"
                type="email"
                label="Correo personal"
                placeholder="Ej. estudiante@correo.com"
                icon={<Mail size={15} />}
                disabled={!canEdit || mutation.isPending}
                error={errors.correoPersonal?.message}
                hasError={Boolean(errors.correoPersonal)}
                {...register('correoPersonal')}
              />

              <InputField
                id="direccion"
                label="Dirección de residencia"
                placeholder="Ej. Av. Gran Colombia No. 12E-96"
                icon={<MapPin size={15} />}
                className="sm:col-span-2"
                disabled={!canEdit || mutation.isPending}
                error={errors.direccion?.message}
                hasError={Boolean(errors.direccion)}
                {...register('direccion')}
              />
            </div>

            <div className="pt-5 border-t border-gray-100 space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <ShieldAlert size={15} className="text-red-500" />
                Contacto de emergencia
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  id="contactoEmergenciaNombre"
                  label="Nombre completo del contacto"
                  placeholder="Ej. Nombre de familiar o acudiente"
                  icon={<UserCircle size={15} />}
                  disabled={!canEdit || mutation.isPending}
                  error={errors.contactoEmergenciaNombre?.message}
                  hasError={Boolean(errors.contactoEmergenciaNombre)}
                  {...register('contactoEmergenciaNombre')}
                />

                <InputField
                  id="contactoEmergenciaTelefono"
                  label="Teléfono de emergencia"
                  placeholder="Ej. 3104567890"
                  icon={<Phone size={15} />}
                  disabled={!canEdit || mutation.isPending}
                  error={errors.contactoEmergenciaTelefono?.message}
                  hasError={Boolean(errors.contactoEmergenciaTelefono)}
                  {...register('contactoEmergenciaTelefono')}
                />
              </div>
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
    </div>
  );
};

export default DatosPersonalesPage;
