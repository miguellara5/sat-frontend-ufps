import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, GraduationCap, DollarSign, User, Building2, UserPlus, CheckCircle2 } from 'lucide-react';
import { EstudianteCard, type EstudianteCardData } from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { postulacionService } from '../services/postulacionService';
import { followupApi, studentApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { useAuthStore } from '../../../store/authStore';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { extractApiErrorMessage } from '../../estudiante/utils/estudianteUtils';
import type { StudentBaseProfile } from '../../estudiante/types/estudianteTypes';
import type { CategoriaRiesgo, NivelRiesgo } from '../types';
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

function buildNames(profile: StudentBaseProfile): { nombres: string; apellidos: string; fullName: string } {
  const nombres = [profile.primerNombre, profile.segundoNombre]
    .filter((p): p is string => Boolean(p && p.trim()))
    .join(' ');
  const apellidos = [profile.primerApellido, profile.segundoApellido]
    .filter((p): p is string => Boolean(p && p.trim()))
    .join(' ');
  const fullName = [nombres, apellidos].filter(Boolean).join(' ') || profile.codigo;
  return { nombres, apellidos, fullName };
}

function resolveProgramCode(profile: StudentBaseProfile, materiaId?: string): string {
  const fromProfile = profile.programa?.trim();
  if (fromProfile && fromProfile.toUpperCase() !== 'N/A') {
    return fromProfile;
  }
  if (materiaId && materiaId.includes('-')) {
    const prefix = materiaId.split('-')[0].trim();
    if (prefix) return prefix;
  }
  return fromProfile || 'N/A';
}

export const PostularEstudiantePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();
  const user = useAuthStore((s) => s.user);

  const navState = location.state as {
    nombres?: string;
    apellidos?: string;
    codigo?: string;
    nivelRiesgo?: NivelRiesgo;
  } | null;

  const [categoria,     setCategoria]     = useState<CategoriaRiesgo>('Académico');
  const [justificacion, setJustificacion] = useState('');
  const [submitting,    setSubmitting]    = useState(false);
  const [exito,         setExito]         = useState(false);
  const [yaPostulado,   setYaPostulado]   = useState(false);
  const [profile,       setProfile]       = useState<StudentBaseProfile | null>(null);
  const [loadError,     setLoadError]     = useState<string | null>(null);
  const [loading,       setLoading]       = useState(true);

  const loadData = useCallback(async () => {
    if (!estudianteId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [studentRes, postulacionesRes] = await Promise.all([
        studentApi.get<StudentBaseProfile>(API_ENDPOINTS.students.byCode(estudianteId)),
        postulacionService.porEstudiante(estudianteId).catch(() => []),
      ]);
      setProfile(studentRes.data);
      const activa = postulacionesRes.find((p) => p.estado !== 'RECHAZADA');
      setYaPostulado(Boolean(activa));
    } catch (err) {
      setProfile(null);
      setLoadError(
        extractApiErrorMessage(
          err,
          'No se pudo cargar la información del estudiante desde student-service.',
        ),
      );
    } finally {
      setLoading(false);
    }
  }, [estudianteId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (!materiaId || !estudianteId) return <Navigate to="/materias" replace />;

  const baseUrl = `/materias/${materiaId}/estudiante/${estudianteId}`;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Volver al perfil
        </Link>
        <LoadingState message="Cargando información del estudiante..." />
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Volver al perfil
        </Link>
        <ErrorState
          message={loadError ?? 'No se pudo obtener la información del estudiante.'}
          onRetry={() => void loadData()}
        />
      </div>
    );
  }

  const { nombres, apellidos, fullName } = buildNames(profile);
  const cardData: EstudianteCardData = {
    codigo: profile.codigo,
    nombres,
    apellidos,
    carrera: profile.programa || null,
    correo: profile.correo || null,
    semestre: profile.semestre || null,
    nivelRiesgo: navState?.nivelRiesgo ?? null,
  };

  if (yaPostulado) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Volver al perfil
        </Link>
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1 min-w-0 w-full space-y-5">
            <EstudianteCard estudiante={cardData} />
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center space-y-3">
              <CheckCircle2 size={48} className="text-green-500 mx-auto" />
              <h2 className="text-xl font-bold text-gray-800">Estudiante ya postulado</h2>
              <p className="text-sm text-gray-500">
                Este estudiante ya tiene una postulación activa registrada en el sistema.
              </p>
              <button
                type="button"
                onClick={() => navigate(baseUrl, { state: navState })}
                className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ backgroundColor: '#C0392B' }}
              >
                Volver al perfil
              </button>
            </div>
          </div>
          <AccionesGestion mode="postular" materiaId={materiaId} estudianteId={estudianteId} yaPostulado={true} />
        </div>
      </div>
    );
  }

  const handlePostular = async () => {
    if (!justificacion.trim() || !profile) return;
    setSubmitting(true);

    const motivo = `[${categoria}] ${justificacion.trim()}`;

    try {
      const programCode = resolveProgramCode(profile, materiaId);
      await postulacionService.crear({
        studentCode:    profile.codigo,
        studentName:    fullName,
        programCode,
        applicantCode:  user?.username ?? 'docente',
        applicantRole:  user?.rol ?? 'DOCENTE',
        reason:         motivo,
        studentEmail:   profile.correo?.trim() || undefined,
        servicio:       'PSICOLOGIA',
        applicantEmail: user?.email ?? undefined,
      });
      await followupApi.post(API_ENDPOINTS.followup.binnacle, {
        student: profile.codigo,
        text: `Postulación registrada por docente ${user?.username ?? ''}. Categoría: ${categoria}. Motivo: ${justificacion.trim()}`,
        role: 'DOCENTE',
      }).catch(() => { /* silencioso */ });
    } catch (err) {
      console.error('PostularEstudiantePage: error al guardar postulación', err);
      setSubmitting(false);
      toast.error('No se pudo registrar la postulación. Verifica que el servidor esté disponible e intenta de nuevo.');
      return;
    }

    setSubmitting(false);
    setExito(true);
    toast.success('Estudiante postulado correctamente');
  };

  if (exito) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ChevronLeft size={16} /> Volver al perfil
        </Link>
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1 min-w-0 w-full space-y-5">
            <EstudianteCard estudiante={cardData} />
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center space-y-3">
              <CheckCircle2 size={48} className="text-green-500 mx-auto" />
              <h2 className="text-xl font-bold text-gray-800">¡Postulación enviada!</h2>
              <p className="text-sm text-gray-500">
                La postulación fue enviada al Director de Plan de Estudios para su aprobación.
                Recibirás una notificación con la decisión.
              </p>
              <button
                type="button"
                onClick={() => navigate(baseUrl, { state: navState })}
                className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ backgroundColor: '#C0392B' }}
              >
                Volver al perfil
              </button>
            </div>
          </div>
          <AccionesGestion mode="postular" materiaId={materiaId} estudianteId={estudianteId} yaPostulado={true} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link to={baseUrl} state={navState} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ChevronLeft size={16} /> Volver al perfil
      </Link>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="flex-1 min-w-0 w-full space-y-5">
          <EstudianteCard estudiante={cardData} />

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Postular Estudiante</h2>

            <div>
              <div className="flex items-baseline justify-between flex-wrap gap-2 mb-4">
                <p className="text-sm font-semibold text-gray-700">Categorías de Riesgo Detectadas</p>
                <p className="text-xs text-gray-400">Seleccione una categoría para detallar la postulación</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIAS.map((cat) => {
                  const active = categoria === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoria(cat.id)}
                      className={`rounded-xl border-2 p-4 text-left transition-all ${
                        active ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white hover:border-red-200 hover:bg-red-50/40'
                      }`}
                    >
                      <span className={`mb-2 block ${active ? 'text-red-600' : 'text-gray-400'}`}>{cat.icon}</span>
                      <p className={`text-sm font-semibold mb-1 ${active ? 'text-red-700' : 'text-gray-700'}`}>{cat.id}</p>
                      <p className="text-xs text-gray-500 leading-snug">{cat.descripcion}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Justificación del Riesgo {categoria}
              </label>
              <textarea
                rows={5}
                value={justificacion}
                onChange={(e) => setJustificacion(e.target.value)}
                placeholder="Describa brevemente la situación..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none focus:border-red-400 transition-colors"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handlePostular}
                disabled={submitting || !justificacion.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#C0392B' }}
                onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.backgroundColor = '#a93226'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#C0392B'; }}
              >
                <UserPlus size={16} />
                {submitting ? 'Postulando...' : 'Postular'}
              </button>
              <button
                type="button"
                onClick={() => navigate(baseUrl, { state: navState })}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>

        <AccionesGestion mode="postular" materiaId={materiaId} estudianteId={estudianteId} yaPostulado={false} />
      </div>
    </div>
  );
};

export default PostularEstudiantePage;
