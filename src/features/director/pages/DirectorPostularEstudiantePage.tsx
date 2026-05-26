import { useState, useEffect } from 'react';
import { useParams, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, GraduationCap, DollarSign, User, Building2, UserPlus, CheckCircle2, ShieldCheck } from 'lucide-react';
import { EstudianteCard } from '../../materias/components/EstudianteCard';
import { getEstudianteDetalle } from '../../materias/services/estudianteService';
import { postulacionService } from '../../materias/services/postulacionService';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import type { CategoriaRiesgo, NivelRiesgo } from '../../materias/types';
import { toast } from 'react-hot-toast';

interface Categoria {
  id: CategoriaRiesgo;
  icon: React.ReactNode;
  descripcion: string;
}

const CATEGORIAS: Categoria[] = [
  { id: 'Académico',     icon: <GraduationCap size={22} />, descripcion: 'Referente al rendimiento y cumplimiento curricular.' },
  { id: 'Económico',     icon: <DollarSign    size={22} />, descripcion: 'Limitaciones financieras que afectan la permanencia.' },
  { id: 'Individual',    icon: <User          size={22} />, descripcion: 'Factores psicosociales o de salud personal.' },
  { id: 'Institucional', icon: <Building2     size={22} />, descripcion: 'Relación con servicios y procesos académicos.' },
];

export const DirectorPostularEstudiantePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();

  const user = useAuthStore((s) => s.user);

  const [categoria,     setCategoria]     = useState<CategoriaRiesgo>('Académico');
  const [justificacion, setJustificacion] = useState('');
  const [submitting,    setSubmitting]    = useState(false);
  const [exito,         setExito]         = useState(false);
  const [yaPostulado,   setYaPostulado]   = useState(false);
  const [checkingApi,   setCheckingApi]   = useState(true);

  if (!materiaId || !estudianteId) return <Navigate to="/director/materias" replace />;

  const navState = location.state as { nombres?: string; apellidos?: string; codigo?: string; nivelRiesgo?: NivelRiesgo } | null;
  const estudiante = getEstudianteDetalle(estudianteId, navState ?? undefined);
  if (!estudiante) return <Navigate to={`/director/materias/${materiaId}`} replace />;

  const baseUrl = `/director/materias/${materiaId}/estudiante/${estudianteId}`;

  // Verificar desde MongoDB si el estudiante ya tiene postulación activa
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    postulacionService.porEstudiante(estudiante.codigo).then((lista) => {
      const activa = lista.find((p) => p.estado !== 'RECHAZADA');
      if (activa) setYaPostulado(true);
    }).finally(() => setCheckingApi(false));
  }, [estudiante.codigo]);

  if (checkingApi) return (
    <div className="flex items-center justify-center py-24 text-gray-400 text-sm">
      Verificando postulaciones...
    </div>
  );

  if (yaPostulado) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Volver al estudiante
        </Link>
        <EstudianteCard estudiante={estudiante} />
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center space-y-3">
          <CheckCircle2 size={48} className="text-green-500 mx-auto" />
          <h2 className="text-xl font-bold text-gray-800">Estudiante ya postulado</h2>
          <p className="text-sm text-gray-500">
            Este estudiante ya tiene una postulación activa registrada en el sistema.
          </p>
          <button onClick={() => navigate(baseUrl, { state: navState })}
            className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: '#C0392B' }}>
            Volver al perfil
          </button>
        </div>
      </div>
    );
  }

  const handlePostular = async () => {
    if (!justificacion.trim()) return;
    setSubmitting(true);

    const motivo = `[${categoria}] ${justificacion.trim()}`;

    // Persistir en backend (ATENDIDO porque lo pone el director directamente)
    try {
      const creada = await postulacionService.crear({
        studentCode:   estudiante.codigo,
        studentName:   `${estudiante.nombres} ${estudiante.apellidos}`,
        programCode:   estudiante.carrera ?? 'INGENIERÍA DE SISTEMAS',
        applicantCode: user?.username ?? 'director',
        applicantRole: 'JEFE_DE_PLAN',
        reason:        motivo,
        studentEmail:  estudiante.email,
        servicio:      'PSICOLOGIA',
      });
      // Mover a IN_REVIEW para que el Vicerrector pueda revisarla y aprobarla
      await postulacionService.actualizarEstado(creada.id, 'IN_REVIEW');
      // Registrar automáticamente en bitácora
      await followupApi.post(API_ENDPOINTS.followup.binnacle, {
        student: estudiante.codigo,
        text: `Postulación registrada por director ${user?.username ?? ''}. Categoría: ${categoria}. Motivo: ${justificacion.trim()}. Enviada a revisión del Vicerrector.`,
        role: 'COORDINADOR',
      }).catch(() => { /* silencioso */ });
    } catch (err) {
      console.error('DirectorPostularEstudiantePage: error al guardar postulación', err);
      setSubmitting(false);
      toast.error('No se pudo registrar la postulación. Verifica que el servidor esté disponible e intenta de nuevo.');
      return;
    }

    setSubmitting(false);
    setExito(true);
    toast.success('Estudiante postulado. Pendiente revisión del Vicerrector.');
  };

  if (exito) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Volver al estudiante
        </Link>
        <EstudianteCard estudiante={estudiante} />
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center space-y-3">
          <ShieldCheck size={48} className="text-green-500 mx-auto" />
          <h2 className="text-xl font-bold text-gray-800">¡Postulación enviada!</h2>
          <p className="text-sm text-gray-500">
            La postulación está en revisión. El Vicerrector recibirá la notificación para su aprobación.
          </p>
          <button onClick={() => navigate(baseUrl, { state: navState })}
            className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: '#C0392B' }}>
            Volver al perfil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Volver al estudiante
      </Link>

      <EstudianteCard estudiante={estudiante} />

      {/* Aviso Director */}
      <div className="flex items-start gap-3 rounded-xl bg-green-50 border border-green-200 px-4 py-3">
        <ShieldCheck size={18} className="text-green-600 mt-0.5 shrink-0" />
        <p className="text-sm text-green-800">
          Como <span className="font-semibold">Director de Plan de Estudios</span>, tu postulación queda aprobada
          de forma inmediata. El docente de la materia recibirá una notificación.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <h2 className="text-xl font-bold text-gray-900">Postular Estudiante al SAT</h2>

        {/* Materia info */}
        <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-sm text-gray-700">
          <span className="font-semibold">Código materia:</span> {materiaId}
        </div>

        {/* Categorías */}
        <div>
          <div className="flex items-baseline justify-between flex-wrap gap-2 mb-4">
            <p className="text-sm font-semibold text-gray-700">Categoría de Riesgo</p>
            <p className="text-xs text-gray-400">Seleccione la categoría principal</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIAS.map((cat) => {
              const active = categoria === cat.id;
              return (
                <button key={cat.id} type="button" onClick={() => setCategoria(cat.id)}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${active ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white hover:border-red-200 hover:bg-red-50/40'}`}>
                  <span className={`mb-2 block ${active ? 'text-red-600' : 'text-gray-400'}`}>{cat.icon}</span>
                  <p className={`text-sm font-semibold mb-1 ${active ? 'text-red-700' : 'text-gray-700'}`}>{cat.id}</p>
                  <p className="text-xs text-gray-500 leading-snug">{cat.descripcion}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Justificación */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Justificación - {categoria}
          </label>
          <textarea rows={5} value={justificacion} onChange={(e) => setJustificacion(e.target.value)}
            placeholder="Describa brevemente la situación del estudiante..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none focus:border-red-400 transition-colors" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-1">
          <button type="button" onClick={handlePostular}
            disabled={submitting || !justificacion.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#C0392B' }}
            onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.backgroundColor = '#a93226'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#C0392B'; }}>
            <UserPlus size={16} />
            {submitting ? 'Postulando...' : 'Postular y Aprobar'}
          </button>
          <button type="button" onClick={() => navigate(baseUrl, { state: navState })}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-colors">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default DirectorPostularEstudiantePage;
