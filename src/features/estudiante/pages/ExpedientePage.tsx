import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  UserCircle,
  GraduationCap,
  BookOpen,
  History,
  Stethoscope,
  Brain,
  Home,
  FileText,
  AlertTriangle,
  Gift,
  CalendarDays,
  Users,
  ArrowRight,
  Mail,
  Phone,
  Printer,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { extractApiErrorMessage } from '../utils/estudianteUtils';
import { EstudianteNavBar } from '../components/EstudianteNavBar';

export const ExpedientePage = () => {
  const user = useAuthStore((s) => s.user);
  const codigo = user?.username ?? '';

  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['estudiante', 'dossier', codigo],
    queryFn: () =>
      estudiantePortalService.getDossier(codigo, {
        nombre: user?.nombre,
        email: user?.email,
        username: user?.username,
      }),
    enabled: Boolean(codigo),
    retry: false,
  });

  const dossier = result?.data;

  if (!codigo) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mi expediente estudiantil"
          subtitle="Vista consolidada de tu perfil, trayectoria académica y seguimiento"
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
          title="Mi expediente estudiantil"
          subtitle={`Código: ${codigo} · Resumen integral de tu seguimiento`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <LoadingState message="Cargando expediente estudiantil..." />
      </div>
    );
  }

  if (isError || !dossier) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <RolePageHeader
          title="Mi expediente estudiantil"
          subtitle={`Código: ${codigo} · Resumen integral de tu seguimiento`}
          backTo="/estudiante"
          backLabel="Volver a mi estado"
        />
        <EstudianteNavBar />
        <ErrorState
          message={extractApiErrorMessage(error, 'No se pudo cargar tu expediente estudiantil.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { datosPersonales, academico, materias } = dossier;
  const fullName =
    [
      datosPersonales.primerNombre,
      datosPersonales.segundoNombre,
      datosPersonales.primerApellido,
      datosPersonales.segundoApellido,
    ]
      .filter((part) => Boolean(part && part.trim()))
      .join(' ') ||
    user?.nombre ||
    datosPersonales.codigo;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <RolePageHeader
          title="Mi expediente estudiantil"
          subtitle={`Código: ${datosPersonales.codigo} · Información personal, académica, materias y seguimiento`}
          backTo="/estudiante/datos-personales"
          backLabel="Volver a mis datos"
        />
        <div className="print:hidden shrink-0">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => window.print()}
            leftIcon={<Printer size={15} />}
          >
            Imprimir expediente
          </Button>
        </div>
      </div>

      <div className="print:hidden">
        <EstudianteNavBar />
      </div>

      {/* ── Resumen personal y académico ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
              <UserCircle size={15} />
              Datos personales
            </h2>
            <Link
              to="/estudiante/datos-personales"
              className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
              style={{ color: '#C0392B' }}
            >
              Ver y editar
              <ArrowRight size={12} />
            </Link>
          </div>

          <div>
            <p className="text-lg font-bold text-gray-800">{fullName}</p>
            <p className="text-sm text-gray-500">
              {datosPersonales.programa || 'Programa académico'}
              {datosPersonales.semestre ? ` · Semestre ${datosPersonales.semestre}` : ''}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-gray-100 text-sm">
            <div>
              <p className="text-xs text-gray-400">Código</p>
              <p className="font-mono font-semibold text-gray-800">{datosPersonales.codigo}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Documento</p>
              <p className="font-mono font-semibold text-gray-800">
                {datosPersonales.documento || 'No registrado'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-gray-700 break-all">
              <Mail size={13} className="text-gray-400 shrink-0" />
              <span className="text-xs">{datosPersonales.correo || 'No registrado'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-700">
              <Phone size={13} className="text-gray-400 shrink-0" />
              <span className="text-xs">{datosPersonales.telefono || 'Sin teléfono'}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
              <GraduationCap size={15} />
              Permanencia académica
            </h2>
            <Link
              to="/estudiante/permanencia"
              className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
              style={{ color: '#C0392B' }}
            >
              Ver historial
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              color={
                academico.estadoMatricula?.toUpperCase() === 'MATRICULADO' ? 'green' : 'amber'
              }
            >
              {academico.estadoMatricula ?? 'Sin dato'}
            </Badge>
            <span className="text-xs text-gray-500">
              Ingreso: {academico.fechaIngreso ?? 'Sin dato'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-400">Semestres</p>
              <p className="text-lg font-bold text-gray-800">
                {academico.semestresCursados !== null ? academico.semestresCursados : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Promedio</p>
              <p className="text-lg font-bold text-gray-800">
                {academico.promedioPonderado !== null
                  ? academico.promedioPonderado.toFixed(2)
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Créditos</p>
              <p className="text-lg font-bold text-gray-800">
                {academico.creditosAprobados !== null ? academico.creditosAprobados : '—'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* ── Materias matriculadas ── */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-2">
            <BookOpen size={15} />
            Materias matriculadas ({materias.length})
          </h2>
          <Link
            to="/estudiante/perfil-academico"
            className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
            style={{ color: '#C0392B' }}
          >
            Ver notas por corte
            <ArrowRight size={12} />
          </Link>
        </div>

        {materias.length === 0 ? (
          <EmptyState message="No tienes materias inscritas en el periodo actual." />
        ) : (
          <Card className="p-5 border border-gray-100 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {materias.map((m) => (
                <div
                  key={`${m.codigo}-${m.grupo}`}
                  className="rounded-xl border border-gray-100 bg-gray-50 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-gray-400">
                      {m.codigo} · Grupo {m.grupo}
                    </p>
                    <p className="text-sm font-semibold text-gray-800 truncate">{m.nombre}</p>
                    <p className="text-xs text-gray-500">{m.horario}</p>
                  </div>
                  <Badge color="gray">{m.creditos} cr.</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}
      </section>

      {/* ── Historias clínicas y bienestar ── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Historias de acompañamiento
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: Stethoscope,
              label: 'Historia Médica',
              desc: 'Antecedentes clínicos y salud',
              to: '/estudiante/historia-clinica',
              color: 'text-blue-600',
              bg: 'bg-blue-50',
            },
            {
              icon: Brain,
              label: 'Historia Psicológica',
              desc: 'Seguimiento psicológico',
              to: '/estudiante/historia-psicologica',
              color: 'text-purple-600',
              bg: 'bg-purple-50',
            },
            {
              icon: Home,
              label: 'Historia Familiar',
              desc: 'Contexto sociofamiliar',
              to: '/estudiante/historia-familiar',
              color: 'text-orange-500',
              bg: 'bg-orange-50',
            },
          ].map(({ icon: Icon, label, desc, to, color, bg }) => (
            <Link
              key={to}
              to={to}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-all group"
            >
              <div className={`p-2.5 rounded-xl ${bg} ${color} w-fit mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-sm font-semibold text-gray-800">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Accesos de seguimiento ── */}
      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Seguimiento y apoyos
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { icon: AlertTriangle, label: 'Riesgos', to: '/estudiante/riesgos' },
            { icon: Gift, label: 'Beneficios', to: '/estudiante/beneficios' },
            { icon: CalendarDays, label: 'Actividades', to: '/estudiante/actividades' },
            { icon: Users, label: 'Reuniones', to: '/estudiante/reuniones' },
            { icon: FileText, label: 'Bitácora', to: '/estudiante/bitacora' },
            { icon: History, label: 'Permanencia', to: '/estudiante/permanencia' },
          ].map(({ icon: Icon, label, to }) => (
            <Link
              key={to}
              to={to}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-2.5 text-sm font-semibold text-gray-700 hover:border-red-200 hover:text-red-700 transition-colors"
            >
              <Icon size={16} className="text-gray-400 shrink-0" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ExpedientePage;
