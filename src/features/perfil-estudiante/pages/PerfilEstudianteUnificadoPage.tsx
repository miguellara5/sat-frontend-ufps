import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  History,
  IdCard,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Send,
  ShieldAlert,
  UserCheck,
  UserCircle,
  UserPlus,
  X,
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { esJefeDePlan } from '../../../config/roles';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import {
  getAuthenticatedActor,
  postulacionService,
} from '../../materias/services/postulacionService';
import {
  getStudentRouteContext,
  studentListPath,
} from '../../materias/utils/studentRoutes';
import { MOTIVO_LABELS } from '../../psicologo/services/historiaPsicologicaService';
import {
  extractApiErrorMessage,
  formatShortDate,
  getSemaphoreStyle,
  isOpenApplication,
} from '../../estudiante/utils/estudianteUtils';
import type { StudentApplicationItem } from '../../estudiante/types/estudianteTypes';
import { PostulacionStepper } from '../../estudiante/components/PostulacionStepper';
import { StudentRiskSection } from '../../estudiante/components/StudentRiskSection';
import { StudentCoursesSection } from '../../estudiante/components/StudentCoursesSection';
import { StudentPermanenciaSection } from '../../estudiante/components/StudentPermanenciaSection';
import { StudentHistoryAndBinnacleSection } from '../../estudiante/components/StudentHistoryAndBinnacleSection';
import { perfilEstudianteService } from '../services/perfilEstudianteService';
import {
  PerfilAccionesSidebar,
  type PerfilTab,
} from '../components/PerfilAccionesSidebar';

interface NavState {
  nombres?: string;
  apellidos?: string;
  codigo?: string;
  codPrograma?: string;
  from?: string;
}

export interface PerfilEstudianteUnificadoPageProps {
  initialTab?: PerfilTab;
}

const TAB_ITEMS: Array<{
  id: PerfilTab;
  label: string;
  icon: typeof UserCircle;
  onlyPsychologist?: boolean;
}> = [
  { id: 'resumen', label: 'Resumen', icon: UserCircle },
  { id: 'academico', label: 'Académico', icon: BookOpen },
  { id: 'riesgo', label: 'Riesgo', icon: ShieldAlert },
  { id: 'seguimiento', label: 'Seguimiento', icon: ClipboardList },
  { id: 'historias', label: 'Historias', icon: Brain, onlyPsychologist: true },
];

export const PerfilEstudianteUnificadoPage = ({
  initialTab = 'resumen',
}: PerfilEstudianteUnificadoPageProps) => {
  const { materiaId, estudianteId } = useParams<{
    materiaId?: string;
    estudianteId: string;
  }>();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const rol = (user?.rol ?? '').toUpperCase();
  const isPsicologo = rol === 'PSICOLOGO';
  const isVicerrector = rol === 'VICERRECTOR';
  const isDocente = rol === 'DOCENTE';
  const isJefe = esJefeDePlan(rol);

  const navState = location.state as NavState | null;
  const routeCtx = getStudentRouteContext(location.pathname);

  const [activeTab, setActiveTab] = useState<PerfilTab>(() =>
    initialTab === 'historias' && !isPsicologo ? 'resumen' : initialTab,
  );
  const [modalAction, setModalAction] = useState<
    'enviar' | 'agendar' | 'atender' | null
  >(null);
  const [actionObs, setActionObs] = useState('');
  const [citaFecha, setCitaFecha] = useState('');
  const [citaHora, setCitaHora] = useState('');
  const [citaLugar, setCitaLugar] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const codigo = estudianteId?.trim() ?? '';

  const personalQuery = useQuery({
    queryKey: ['perfil-estudiante', 'personal', codigo],
    queryFn: () => perfilEstudianteService.getPersonalInfo(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const coursesQuery = useQuery({
    queryKey: ['perfil-estudiante', 'courses', codigo],
    queryFn: () => perfilEstudianteService.getCourses(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const academicRecordQuery = useQuery({
    queryKey: ['perfil-estudiante', 'academic-record', codigo],
    queryFn: () => perfilEstudianteService.getAcademicRecord(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const riskQuery = useQuery({
    queryKey: ['perfil-estudiante', 'risk', codigo],
    queryFn: () => perfilEstudianteService.getRiskData(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const followupQuery = useQuery({
    queryKey: ['perfil-estudiante', 'followup', codigo],
    queryFn: () => perfilEstudianteService.getFollowupData(codigo),
    enabled: Boolean(codigo),
    retry: false,
  });

  const historiesQuery = useQuery({
    queryKey: ['perfil-estudiante', 'histories', codigo],
    queryFn: () => perfilEstudianteService.getPsychologistHistories(codigo),
    enabled: Boolean(codigo) && isPsicologo,
    retry: false,
  });

  const canReadAc012Courses = isJefe || isVicerrector || isPsicologo || rol === 'MEDICO';
  const isAc012Student = Boolean(riskQuery.data?.overview?.esAc012);

  const ac012CoursesQuery = useQuery({
    queryKey: ['perfil-estudiante', 'ac012-courses', codigo],
    queryFn: () => perfilEstudianteService.getAc012Courses(codigo),
    enabled: Boolean(codigo) && isAc012Student && canReadAc012Courses,
    retry: false,
  });

  if (!codigo) {
    return <Navigate to={studentListPath(routeCtx, navState?.from)} replace />;
  }

  const personalInfo = personalQuery.data?.personalInfo ?? null;
  const contactUnavailable = personalQuery.data?.contactUnavailable ?? false;
  const courses = coursesQuery.data ?? [];
  const ac012Courses = ac012CoursesQuery.data ?? [];
  const riskOverview = riskQuery.data?.overview ?? null;
  const riskHistory = riskQuery.data?.history ?? [];
  const applications = followupQuery.data?.applications ?? [];
  const binnacle = followupQuery.data?.binnacle ?? [];
  const timeline = followupQuery.data?.timeline ?? [];

  const fullName = personalInfo
    ? [
        personalInfo.primerNombre,
        personalInfo.segundoNombre,
        personalInfo.primerApellido,
        personalInfo.segundoApellido,
      ]
        .filter((part): part is string => Boolean(part && part.trim()))
        .join(' ') || `Estudiante ${codigo}`
    : navState?.nombres || navState?.apellidos
      ? `${navState.nombres ?? ''} ${navState.apellidos ?? ''}`.trim()
      : `Estudiante ${codigo}`;

  const openApplications = applications.filter(isOpenApplication);
  const newestOpenApp = openApplications[0] ?? null;

  const vicerrectorEnRevisionApp =
    openApplications.find((a) => (a.status ?? '').toUpperCase() === 'EN_REVISION') ??
    null;

  const psicologiaOpenApps = openApplications.filter(
    (a) => (a.servicio ?? 'PSICOLOGIA').toUpperCase() !== 'MEDICINA',
  );
  const psicologoAgendableApp =
    psicologiaOpenApps.find((a) => {
      const s = (a.status ?? '').toUpperCase();
      return s === 'SIN_ATENDER' || s === 'EN_REVISION';
    }) ?? null;
  const psicologoAtendibleApp =
    psicologiaOpenApps.find((a) => {
      const s = (a.status ?? '').toUpperCase();
      return s === 'NOTIFICADO_PARA_CITA' || s === 'APPOINTMENT_SCHEDULED';
    }) ?? null;

  const canPostular = isDocente || isJefe;
  const alreadyPostulated = openApplications.length > 0;
  const canEnviarProfesional = isVicerrector && Boolean(vicerrectorEnRevisionApp);
  const canAgendarCita = isPsicologo && Boolean(psicologoAgendableApp);
  const canMarcarAtendido = isPsicologo && Boolean(psicologoAtendibleApp);

  const visibleTabs = TAB_ITEMS.filter(
    (tab) => !tab.onlyPsychologist || isPsicologo,
  );

  const postularPath = isJefe
    ? `/director/materias/${materiaId ?? '0'}/estudiante/${codigo}/postular`
    : `/materias/${materiaId ?? '0'}/estudiante/${codigo}/postular`;

  const bitacoraPath = isPsicologo
    ? `/psicologo/bitacora/${codigo}`
    : isVicerrector
      ? location.pathname.startsWith('/vicerrector/')
        ? `/vicerrector/estudiante/${codigo}/bitacora`
        : `/facultades/estudiante/${codigo}/bitacora`
      : isJefe
        ? materiaId
          ? `/director/materias/${materiaId}/estudiante/${codigo}/bitacora`
          : `/director/estudiante/${codigo}/bitacora`
        : `/materias/${materiaId ?? '0'}/estudiante/${codigo}/bitacora`;

  const handleGoPostular = () => {
    navigate(postularPath, {
      state: {
        ...navState,
        codigo,
        nombres: personalInfo
          ? `${personalInfo.primerNombre} ${personalInfo.segundoNombre ?? ''}`.trim()
          : navState?.nombres,
        apellidos: personalInfo
          ? `${personalInfo.primerApellido} ${personalInfo.segundoApellido ?? ''}`.trim()
          : navState?.apellidos,
      },
    });
  };

  const handleGoBitacora = () => {
    navigate(bitacoraPath, { state: navState });
  };

  const openModal = (type: 'enviar' | 'agendar' | 'atender') => {
    setActionObs('');
    setCitaFecha('');
    setCitaHora('');
    setCitaLugar('');
    setModalAction(type);
  };

  const closeModal = () => {
    setModalAction(null);
    setActionObs('');
  };

  const refreshFollowup = () => {
    void queryClient.invalidateQueries({
      queryKey: ['perfil-estudiante', 'followup', codigo],
    });
  };

  const handleConfirmAction = async () => {
    if (!modalAction) return;
    const actor = getAuthenticatedActor();
    setActionSubmitting(true);
    try {
      if (modalAction === 'enviar' && vicerrectorEnRevisionApp) {
        await followupApi.put(
          API_ENDPOINTS.followup.postulacionEstado(vicerrectorEnRevisionApp.id),
          {
            estado: 'NOTIFICADO_PARA_CITA',
            observacion: actionObs.trim() || null,
            actorRole: actor.actorRole ?? 'VICERRECTOR',
            actorCode: actor.actorCode ?? null,
          },
        );
        toast.success('Postulación enviada al profesional.');
      } else if (modalAction === 'agendar' && psicologoAgendableApp) {
        const statusUpper = (psicologoAgendableApp.status ?? '').toUpperCase();
        const profesionalEmail =
          user?.email || (user?.username?.includes('@') ? user.username : undefined);
        const partesNota = [
          citaFecha ? `Fecha: ${citaFecha}` : '',
          citaHora ? `Hora: ${citaHora}` : '',
          citaLugar.trim() ? `Lugar: ${citaLugar.trim()}` : '',
          actionObs.trim(),
        ].filter(Boolean);
        const notaCita = partesNota.join(' · ') || 'Cita agendada con psicología';

        if (statusUpper === 'SIN_ATENDER') {
          await postulacionService.actualizarEstado(
            psicologoAgendableApp.id,
            'EN_REVISION',
          );
        }
        await postulacionService.actualizarEstado(
          psicologoAgendableApp.id,
          'NOTIFICADO_PARA_CITA',
          notaCita,
          profesionalEmail,
        );
        await followupApi.post(API_ENDPOINTS.followup.binnacle, {
          student: codigo,
          text: `[Cita agendada por psicología] ${notaCita}`,
          role: 'psicologo',
        });
        toast.success('Cita agendada correctamente.');
      } else if (modalAction === 'atender' && psicologoAtendibleApp) {
        const resumen = actionObs.trim() || 'Atención psicológica registrada.';
        await postulacionService.actualizarEstado(
          psicologoAtendibleApp.id,
          'ATENDIDO',
          resumen,
        );
        await followupApi.post(API_ENDPOINTS.followup.binnacle, {
          student: codigo,
          text: `[Atención psicológica] ${resumen}`,
          role: 'psicologo',
        });
        toast.success('Atención registrada.');
      }
      refreshFollowup();
      closeModal();
    } catch {
      toast.error('No se pudo completar la acción. Intenta nuevamente.');
    } finally {
      setActionSubmitting(false);
    }
  };

  const academicCredits =
    courses.length > 0
      ? courses.reduce((sum, c) => sum + (c.creditos || 0), 0)
      : null;

  const academicSummary = {
    promedio: riskOverview?.promedioSnapshot ?? academicRecordQuery.data?.promedioPonderado ?? null,
    creditos: academicCredits,
    materias: courses.length > 0 ? courses.length : null,
    periodo: riskOverview?.periodoSnapshot ?? null,
  };

  const academicSemStyle = riskOverview
    ? getSemaphoreStyle(
        riskOverview.esAc012
          ? 'AC012'
          : riskOverview.academicLevel ?? 'VERDE',
        !riskOverview.esAc012 && riskOverview.academicLevel === null,
      )
    : null;

  const modalApp: StudentApplicationItem | null =
    modalAction === 'enviar'
      ? vicerrectorEnRevisionApp
      : modalAction === 'agendar'
        ? psicologoAgendableApp
        : modalAction === 'atender'
          ? psicologoAtendibleApp
          : null;

  return (
    <div className="max-w-6xl mx-auto pb-10 space-y-6">
      <Link
        to={studentListPath(routeCtx, navState?.from)}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver al listado
      </Link>

      {/* Encabezado unificado del perfil del estudiante */}
      <Card className="p-5 sm:p-6 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="text-xl sm:text-2xl font-bold break-words"
                style={{ color: '#C0392B' }}
              >
                {fullName}
              </h1>
              {academicSemStyle && (
                <span
                  data-testid="profile-header-risk-badge"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${academicSemStyle.bg} ${academicSemStyle.text} ${academicSemStyle.border}`}
                >
                  <span className={`w-2 h-2 rounded-full ${academicSemStyle.dot}`} />
                  {academicSemStyle.label}
                </span>
              )}
              {riskOverview?.esAc012 && (
                <Badge color="red">AC012 · Matrícula condicional</Badge>
              )}
              {(riskOverview?.fuenteNotas === 'SIMULADA' ||
                courses.some((c) => c.fuenteNotas === 'SIMULADA')) && (
                <Badge color="amber">Notas simuladas</Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500">
              <span className="font-mono font-semibold text-gray-700">
                Código: {codigo}
              </span>
              {personalInfo?.programa && (
                <span className="inline-flex items-center gap-1">
                  <GraduationCap size={14} className="text-gray-400 shrink-0" />
                  {personalInfo.programa}
                </span>
              )}
              {personalInfo?.correo && (
                <span className="inline-flex items-center gap-1 break-all">
                  <Mail size={14} className="text-gray-400 shrink-0" />
                  {personalInfo.correo}
                </span>
              )}
            </div>
          </div>

          {/* Acciones principales por rol en el encabezado */}
          <div
            className="flex flex-wrap items-center gap-2 shrink-0"
            data-testid="profile-header-actions"
          >
            {canPostular && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={alreadyPostulated}
                onClick={handleGoPostular}
                leftIcon={<UserPlus size={14} />}
              >
                {alreadyPostulated ? 'Ya postulado' : 'Postular'}
              </Button>
            )}

            {canEnviarProfesional && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => openModal('enviar')}
                leftIcon={<Send size={14} />}
              >
                Enviar al profesional
              </Button>
            )}

            {canAgendarCita && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => openModal('agendar')}
                leftIcon={<CalendarPlus size={14} />}
              >
                Agendar cita
              </Button>
            )}

            {canMarcarAtendido && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => openModal('atender')}
                leftIcon={<CheckCircle2 size={14} />}
              >
                Marcar atendido
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGoBitacora}
              leftIcon={<BookOpen size={14} />}
            >
              Registrar en bitácora
            </Button>
          </div>
        </div>
      </Card>

      {/* Navegación por pestañas (mismo estilo que EstudianteNavBar) */}
      <nav
        aria-label="Secciones del perfil del estudiante"
        data-testid="profile-tabs-nav"
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2"
      >
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {visibleTabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`profile-tab-${id}`}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 border border-transparent'
                }`}
                style={isActive ? { color: '#C0392B' } : undefined}
              >
                <Icon size={14} className="shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Cuerpo: contenido principal + panel lateral Acciones de Gestión */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* ── 1. RESUMEN ── */}
          {activeTab === 'resumen' && (
            <div data-testid="tab-panel-resumen" className="space-y-6">
              {personalQuery.isLoading ? (
                <LoadingState message="Cargando información del estudiante..." />
              ) : personalQuery.isError || !personalInfo ? (
                <ErrorState
                  message={
                    axios.isAxiosError(personalQuery.error) &&
                    personalQuery.error.response?.status === 404
                      ? 'Estudiante no encontrado.'
                      : extractApiErrorMessage(
                          personalQuery.error,
                          'No disponible: no se pudieron consultar los datos del estudiante.',
                        )
                  }
                  onRetry={() => void personalQuery.refetch()}
                />
              ) : (
                <>
                  <Card className="p-5 sm:p-6 border border-gray-100 shadow-sm space-y-5">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                      <IdCard size={18} className="text-red-600" />
                      Datos institucionales (SIA)
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                      <ReadOnlyField label="Nombre completo" value={fullName} />
                      <ReadOnlyField label="Código" value={personalInfo.codigo} mono />
                      <ReadOnlyField
                        label="Documento"
                        value={personalInfo.documento || 'No disponible'}
                      />
                      <ReadOnlyField
                        label="Programa académico"
                        value={personalInfo.programa || 'No disponible'}
                      />
                      <ReadOnlyField
                        label="Correo institucional"
                        value={personalInfo.correo || 'No disponible'}
                        icon={<Mail size={14} className="text-gray-400 shrink-0" />}
                      />
                      {personalInfo.semestre && (
                        <ReadOnlyField
                          label="Semestre"
                          value={personalInfo.semestre}
                        />
                      )}
                    </div>
                  </Card>

                  <Card className="p-5 sm:p-6 border border-gray-100 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                        <Phone size={18} className="text-red-600" />
                        Datos de contacto registrados (solo lectura)
                      </h2>
                      {contactUnavailable && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void personalQuery.refetch()}
                          leftIcon={<RefreshCw size={13} />}
                        >
                          Reintentar
                        </Button>
                      )}
                    </div>

                    {contactUnavailable ? (
                      <p className="text-sm text-gray-500">
                        No disponible en este momento para tu rol o servicio.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                        <ReadOnlyField
                          label="Teléfono"
                          value={personalInfo.telefono || 'Sin registrar'}
                          icon={<Phone size={14} className="text-gray-400 shrink-0" />}
                        />
                        <ReadOnlyField
                          label="Dirección"
                          value={personalInfo.direccion || 'Sin registrar'}
                          icon={<MapPin size={14} className="text-gray-400 shrink-0" />}
                        />
                      </div>
                    )}
                  </Card>
                </>
              )}

              {/* Riesgo académico del snapshot */}
              <Card className="p-5 sm:p-6 border border-gray-100 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                    <AlertTriangle size={18} className="text-red-600" />
                    Riesgo académico actual
                  </h2>
                  {riskOverview?.periodoSnapshot && (
                    <span className="text-xs text-gray-400">
                      Periodo: <strong className="text-gray-600">{riskOverview.periodoSnapshot}</strong>
                    </span>
                  )}
                </div>

                {riskQuery.isLoading ? (
                  <LoadingState message="Consultando riesgo académico..." />
                ) : riskQuery.isError || !riskOverview ? (
                  <ErrorState
                    message="No disponible: no se pudo cargar el riesgo académico."
                    onRetry={() => void riskQuery.refetch()}
                  />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500 uppercase font-semibold">
                        Estado del semáforo
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {academicSemStyle && (
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${academicSemStyle.bg} ${academicSemStyle.text} ${academicSemStyle.border}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${academicSemStyle.dot}`} />
                            {academicSemStyle.label}
                          </span>
                        )}
                        {riskOverview.esAc012 && (
                          <Badge color="red">AC012 activo</Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-xs text-gray-400 uppercase font-semibold">
                          Promedio
                        </p>
                        <p className="text-lg font-bold text-gray-800">
                          {riskOverview.promedioSnapshot !== null
                            ? riskOverview.promedioSnapshot.toFixed(2)
                            : 'Sin dato'}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveTab('riesgo')}
                      >
                        Ver detalle de riesgo
                      </Button>
                    </div>
                  </div>
                )}
              </Card>

              {/* Materias en AC012 (solo si esAc012 y el rol tiene alcance sobre SIA) */}
              {isAc012Student && canReadAc012Courses && (
                <section data-testid="ac012-courses-section">
                <Card
                  className="p-5 sm:p-6 border border-gray-100 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                      <BookOpen size={18} className="text-red-600" />
                      Materias en AC012
                    </h2>
                    {ac012Courses.length > 0 && (
                      <Badge
                        color={
                          ac012Courses[0].fuenteDatos === 'MOCK' ? 'amber' : 'gray'
                        }
                      >
                        Fuente: {ac012Courses[0].fuenteDatos === 'MOCK' ? 'MOCK' : 'SIA'}
                      </Badge>
                    )}
                  </div>

                  {ac012CoursesQuery.isLoading ? (
                    <LoadingState message="Consultando materias en AC012..." />
                  ) : ac012CoursesQuery.isError ? (
                    <ErrorState
                      message={extractApiErrorMessage(
                        ac012CoursesQuery.error,
                        'No disponible: no se pudieron consultar las materias en AC012.',
                      )}
                      onRetry={() => void ac012CoursesQuery.refetch()}
                    />
                  ) : ac012Courses.length === 0 ? (
                    <EmptyState message="No se registran materias en AC012 para este estudiante." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          <tr>
                            <th className="px-4 py-2.5">Código</th>
                            <th className="px-4 py-2.5">Nombre</th>
                            <th className="px-4 py-2.5 text-center">Créditos</th>
                            <th className="px-4 py-2.5 text-center">Grupo</th>
                            <th className="px-4 py-2.5 text-center">Semestre</th>
                            <th className="px-4 py-2.5 text-right">Fuente</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {ac012Courses.map((c, idx) => {
                            const source = c.fuenteDatos === 'MOCK' ? 'MOCK' : 'SIA';
                            return (
                              <tr
                                key={`${c.codigo}-${c.grupo ?? idx}`}
                                className="hover:bg-gray-50/70"
                              >
                                <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-800">
                                  {c.codigo || '—'}
                                </td>
                                <td className="px-4 py-3 text-gray-800 font-medium">
                                  {c.nombre}
                                </td>
                                <td className="px-4 py-3 text-center text-gray-600">
                                  {c.creditos ?? '—'}
                                </td>
                                <td className="px-4 py-3 text-center font-mono text-xs text-gray-600">
                                  {c.grupo ?? '—'}
                                </td>
                                <td className="px-4 py-3 text-center text-gray-600">
                                  {c.semestre ?? '—'}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <Badge color={source === 'MOCK' ? 'amber' : 'gray'}>
                                    {source}
                                  </Badge>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
                </section>
              )}
            </div>
          )}

          {/* ── 2. ACADÉMICO ── */}
          {activeTab === 'academico' && (
            <div data-testid="tab-panel-academico" className="space-y-8">
              <section className="space-y-4">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  Materias y notas por corte
                </h2>
                {coursesQuery.isLoading ? (
                  <LoadingState message="Cargando asignaturas matriculadas..." />
                ) : coursesQuery.isError ? (
                  <ErrorState
                    message={extractApiErrorMessage(
                      coursesQuery.error,
                      'No disponible: no se pudieron cargar las asignaturas.',
                    )}
                    onRetry={() => void coursesQuery.refetch()}
                  />
                ) : (
                  <StudentCoursesSection courses={courses} />
                )}
              </section>

              <section className="space-y-4">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  Permanencia académica
                </h2>
                {academicRecordQuery.isLoading ? (
                  <LoadingState message="Cargando permanencia académica..." />
                ) : academicRecordQuery.isError || !academicRecordQuery.data ? (
                  <ErrorState
                    message={extractApiErrorMessage(
                      academicRecordQuery.error,
                      'No disponible: no se pudo cargar el registro de permanencia.',
                    )}
                    onRetry={() => void academicRecordQuery.refetch()}
                  />
                ) : (
                  <StudentPermanenciaSection record={academicRecordQuery.data} />
                )}
              </section>
            </div>
          )}

          {/* ── 3. RIESGO ── */}
          {activeTab === 'riesgo' && (
            <div data-testid="tab-panel-riesgo" className="space-y-8">
              {riskQuery.isLoading ? (
                <LoadingState message="Cargando factores e historial de riesgo..." />
              ) : riskQuery.isError || !riskOverview ? (
                <ErrorState
                  message={extractApiErrorMessage(
                    riskQuery.error,
                    'No disponible: no se pudo cargar el riesgo del estudiante.',
                  )}
                  onRetry={() => void riskQuery.refetch()}
                />
              ) : (
                <>
                  <StudentRiskSection
                    riskOverview={riskOverview}
                    academicSummary={academicSummary}
                    linkBenefitsToPortal={false}
                  />

                  <section className="space-y-3">
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
                      <History size={15} />
                      Historial de riesgo ({riskHistory.length})
                    </h2>
                    {riskHistory.length === 0 ? (
                      <EmptyState message="No hay cambios de riesgo registrados en el historial." />
                    ) : (
                      <Card className="border border-gray-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                              <tr>
                                <th className="px-4 sm:px-5 py-3">Fecha</th>
                                <th className="px-4 sm:px-5 py-3">Periodo</th>
                                <th className="px-4 sm:px-5 py-3">Nivel</th>
                                <th className="px-4 sm:px-5 py-3">AC012</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {riskHistory.map((item, idx) => {
                                const sem = getSemaphoreStyle(
                                  item.esAc012 ? 'AC012' : item.nivelRiesgo,
                                );
                                return (
                                  <tr
                                    key={item.id ?? `${item.periodo}-${idx}`}
                                    className="hover:bg-gray-50/70"
                                  >
                                    <td className="px-4 sm:px-5 py-3 text-xs text-gray-600">
                                      {formatShortDate(item.fecha)}
                                    </td>
                                    <td className="px-4 sm:px-5 py-3 font-mono text-xs font-semibold text-gray-800">
                                      {item.periodo}
                                    </td>
                                    <td className="px-4 sm:px-5 py-3">
                                      <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sem.bg} ${sem.text} ${sem.border}`}
                                      >
                                        <span className={`w-2 h-2 rounded-full ${sem.dot}`} />
                                        {item.nivelRiesgoLabel || sem.label}
                                      </span>
                                    </td>
                                    <td className="px-4 sm:px-5 py-3 text-xs font-semibold text-gray-700">
                                      {item.esAc012 ? 'Sí' : 'No'}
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
                </>
              )}
            </div>
          )}

          {/* ── 4. SEGUIMIENTO ── */}
          {activeTab === 'seguimiento' && (
            <div data-testid="tab-panel-seguimiento" className="space-y-8">
              {followupQuery.isLoading ? (
                <LoadingState message="Cargando postulaciones y bitácora..." />
              ) : followupQuery.isError ? (
                <ErrorState
                  message={extractApiErrorMessage(
                    followupQuery.error,
                    'No disponible: no se pudo cargar el seguimiento del estudiante.',
                  )}
                  onRetry={() => void followupQuery.refetch()}
                />
              ) : (
                <>
                  {applications.length > 0 ? (
                    <PostulacionStepper applications={applications} />
                  ) : (
                    <EmptyState message="Este estudiante no tiene postulaciones registradas." />
                  )}

                  <StudentHistoryAndBinnacleSection
                    timelineItems={timeline}
                    binnacleItems={binnacle}
                  />
                </>
              )}
            </div>
          )}

          {/* ── 5. HISTORIAS (SOLO PSICOLOGO) ── */}
          {activeTab === 'historias' && isPsicologo && (
            <div data-testid="tab-panel-historias" className="space-y-6">
              {historiesQuery.isLoading ? (
                <LoadingState message="Cargando historias psicológica y familiar..." />
              ) : historiesQuery.isError ? (
                <ErrorState
                  message="No disponible: no se pudieron consultar las historias del estudiante."
                  onRetry={() => void historiesQuery.refetch()}
                />
              ) : (
                <>
                  {/* Historia psicológica */}
                  <Card className="p-5 sm:p-6 border border-gray-100 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                      <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                        <Brain size={18} className="text-red-600" />
                        Historia psicológica ({historiesQuery.data?.psychological.length ?? 0})
                      </h2>
                      <Link
                        to={`/psicologo/historia-psicologica/${codigo}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-colors"
                        style={{ backgroundColor: '#C0392B' }}
                      >
                        <span>Editar historia psicológica</span>
                        <ExternalLink size={12} />
                      </Link>
                    </div>

                    {!historiesQuery.data || historiesQuery.data.psychological.length === 0 ? (
                      <EmptyState message="No hay registros en la historia psicológica de este estudiante." />
                    ) : (
                      <div className="space-y-3">
                        {historiesQuery.data.psychological.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-gray-800">
                                {MOTIVO_LABELS[item.motivoConsulta] ?? item.motivoConsulta}
                              </span>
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
                            {item.problematicaActual && (
                              <p className="text-xs text-gray-700 leading-relaxed">
                                <strong>Problemática:</strong> {item.problematicaActual}
                              </p>
                            )}
                            {item.diagnostico && (
                              <p className="text-xs text-gray-700 leading-relaxed">
                                <strong>Diagnóstico:</strong> {item.diagnostico}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  {/* Historia familiar */}
                  <Card className="p-5 sm:p-6 border border-gray-100 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
                      <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800">
                        <HeartHandshake size={18} className="text-red-600" />
                        Historia familiar
                      </h2>
                      <Link
                        to={`/psicologo/historia-familiar/${codigo}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-colors"
                        style={{ backgroundColor: '#C0392B' }}
                      >
                        <span>Editar historia familiar</span>
                        <ExternalLink size={12} />
                      </Link>
                    </div>

                    {!historiesQuery.data?.family ? (
                      <EmptyState message="No hay una historia familiar registrada para este estudiante." />
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-700">
                        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-1">
                          <p className="font-semibold text-gray-400 uppercase">Composición familiar</p>
                          <p className="text-sm text-gray-800 whitespace-pre-line">
                            {historiesQuery.data.family.composicionFamiliar || 'Sin registrar'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-1">
                          <p className="font-semibold text-gray-400 uppercase">Relaciones familiares</p>
                          <p className="text-sm text-gray-800 whitespace-pre-line">
                            {historiesQuery.data.family.relacionesFamiliares || 'Sin registrar'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-1 sm:col-span-2">
                          <p className="font-semibold text-gray-400 uppercase">Antecedentes relevantes</p>
                          <p className="text-sm text-gray-800 whitespace-pre-line">
                            {historiesQuery.data.family.antecedentesRelevantes || 'Sin registrar'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-1 sm:col-span-2">
                          <p className="font-semibold text-gray-400 uppercase">Observaciones</p>
                          <p className="text-sm text-gray-800 whitespace-pre-line">
                            {historiesQuery.data.family.observaciones || 'Sin observaciones'}
                          </p>
                        </div>
                      </div>
                    )}
                  </Card>
                </>
              )}
            </div>
          )}
        </div>

        {/* Panel lateral Acciones de Gestión conservado */}
        <PerfilAccionesSidebar
          rol={rol}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          activeApplication={newestOpenApp}
          canPostular={canPostular}
          alreadyPostulated={alreadyPostulated}
          canEnviarProfesional={canEnviarProfesional}
          canAgendarCita={canAgendarCita}
          canMarcarAtendido={canMarcarAtendido}
          onPostular={handleGoPostular}
          onEnviarProfesional={() => openModal('enviar')}
          onAgendarCita={() => openModal('agendar')}
          onMarcarAtendido={() => openModal('atender')}
          onRegistrarBitacora={handleGoBitacora}
        />
      </div>

      {/* Modal de acción directa para Vicerrector / Psicólogo */}
      {modalAction && modalApp && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-base text-gray-800">
                {modalAction === 'enviar'
                  ? 'Enviar al profesional'
                  : modalAction === 'agendar'
                    ? 'Agendar cita psicológica'
                    : 'Marcar como atendido'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Cerrar"
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-100 p-3.5 text-xs text-gray-600 space-y-1">
              <p className="font-semibold text-gray-800 text-sm">{fullName}</p>
              <p className="font-mono">{codigo}</p>
              {modalApp.reason && <p className="italic">"{modalApp.reason}"</p>}
            </div>

            {modalAction === 'agendar' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={citaFecha}
                    onChange={(e) => setCitaFecha(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Hora
                  </label>
                  <input
                    type="time"
                    value={citaHora}
                    onChange={(e) => setCitaHora(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Lugar o enlace
                  </label>
                  <input
                    type="text"
                    value={citaLugar}
                    onChange={(e) => setCitaLugar(e.target.value)}
                    placeholder="Ej: Bienestar Universitario, Consultorio 2"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Observación {modalAction === 'atender' ? '' : '(opcional)'}
              </label>
              <textarea
                rows={3}
                value={actionObs}
                onChange={(e) => setActionObs(e.target.value)}
                placeholder="Escribe una observación para el historial..."
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" onClick={closeModal}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={actionSubmitting}
                onClick={() => void handleConfirmAction()}
              >
                {actionSubmitting ? 'Guardando...' : 'Confirmar'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ReadOnlyField = ({
  label,
  value,
  icon,
  mono = false,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  mono?: boolean;
}) => (
  <div className="min-w-0">
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p
      className={`text-sm font-medium text-gray-800 flex items-center gap-1.5 break-words ${
        mono ? 'font-mono' : ''
      }`}
    >
      {icon}
      <span className="min-w-0 break-words">{value}</span>
    </p>
  </div>
);

export default PerfilEstudianteUnificadoPage;
