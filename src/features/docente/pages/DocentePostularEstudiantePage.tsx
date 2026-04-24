import { useEffect, useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, GraduationCap, DollarSign, User, Building2,
  UserPlus, CheckCircle2,
} from 'lucide-react';
import { PostulacionActions } from '../components/PostulacionActions';
import { usePostulacionesStore, usePostulacionEstudiante } from '../../../store/postulacionesStore';
import { useAuthStore } from '../../../store/authStore';
import { estudianteDocenteService } from '../services/estudianteDocenteService';
import { toast } from 'react-hot-toast';
import type { CategoriaRiesgo, EstudianteSiaPerfilAPI } from '../types';

// ─── Datos de categorías ──────────────────────────────────────────────────────

interface Categoria {
  id: CategoriaRiesgo;
  icon: React.ReactNode;
  descripcion: string;
}

const CATEGORIAS: Categoria[] = [
  {
    id: 'Académico',
    icon: <GraduationCap size={22} />,
    descripcion: 'Bajo rendimiento académico o dificultades curriculares.',
  },
  {
    id: 'Económico',
    icon: <DollarSign size={22} />,
    descripcion: 'Limitaciones financieras que afectan la permanencia.',
  },
  {
    id: 'Individual',
    icon: <User size={22} />,
    descripcion: 'Factores psicosociales o de salud personal.',
  },
  {
    id: 'Institucional',
    icon: <Building2 size={22} />,
    descripcion: 'Relación con servicios y procesos académicos de la UFPS.',
  },
];

// ─── Componente ───────────────────────────────────────────────────────────────

export const DocentePostularEstudiantePage = () => {
  const navigate = useNavigate();
  const { materiaKey, estudianteId } = useParams<{ materiaKey: string; estudianteId: string }>();

  const postular          = usePostulacionesStore((s) => s.postular);
  const user              = useAuthStore((s) => s.user);
  const postulacionActual = usePostulacionEstudiante(estudianteId ?? '', materiaKey ?? '');

  const [perfil,       setPerfil]       = useState<EstudianteSiaPerfilAPI | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [categoria,    setCategoria]    = useState<CategoriaRiesgo>('Académico');
  const [justificacion,setJustificacion]= useState('');
  const [submitting,   setSubmitting]   = useState(false);
  const [exito,        setExito]        = useState(false);

  useEffect(() => {
    if (!estudianteId) return;
    estudianteDocenteService
      .getPerfil(estudianteId)
      .then((r) => setPerfil(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [estudianteId]);

  if (!materiaKey || !estudianteId) return <Navigate to="/docente/materias" replace />;

  const baseUrl = `/docente/materias/${materiaKey}/estudiante/${estudianteId}`;

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  if (!perfil) return <Navigate to={`/docente/materias/${materiaKey}`} replace />;

  // Ya existe una postulación activa para esta materia
  if (postulacionActual) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <CheckCircle2 size={48} className="text-green-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-800">Estudiante ya postulado</h2>
        <p className="text-sm text-gray-500">
          Categoría: <span className="font-semibold">{postulacionActual.categoria}</span>
          {' · '}Estado: <span className="font-semibold">{postulacionActual.estado}</span>
        </p>
        <button
          type="button"
          onClick={() => navigate(baseUrl)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: '#C0392B' }}
        >
          Volver al perfil
        </button>
      </div>
    );
  }

  const handlePostular = async () => {
    if (!justificacion.trim()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const parts = materiaKey.split('_');
    postular({
      estudianteId,
      estudianteNombres:   perfil.nombre,
      estudianteApellidos: perfil.apellido,
      estudianteCodigo:    perfil.codigo,
      materiaId:           materiaKey,
      materiaNombre:       parts[1] ?? materiaKey,
      materiaGrupo:        parts[2] ?? '',
      docenteUsername:     user?.sub ?? 'docente',
      docenteNombre:       user?.sub ?? 'Docente',
      carrera:             perfil.programa,
      categoria,
      justificacion:       justificacion.trim(),
    });

    setSubmitting(false);
    setExito(true);
    toast.success('Estudiante postulado correctamente al SAT');
  };

  if (exito) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <CheckCircle2 size={48} className="text-green-500 mx-auto" />
        <h2 className="text-xl font-bold text-gray-800">¡Postulación enviada!</h2>
        <p className="text-sm text-gray-500">
          La postulación fue enviada al Coordinador de Plan de Estudios para su aprobación.
        </p>
        <button
          type="button"
          onClick={() => navigate(baseUrl)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ backgroundColor: '#C0392B' }}
        >
          Volver al perfil
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <Link
        to={baseUrl}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver al perfil del estudiante
      </Link>

      <div className="flex gap-6 items-start">
        {/* Formulario */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Header del estudiante */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-red-600 font-bold shrink-0">
                {perfil.nombre.charAt(0)}{perfil.apellido.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-base font-semibold text-gray-900">
                  {perfil.apellido}, {perfil.nombre}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Programa {perfil.programa} · Código {perfil.codigo}
                </p>
              </div>
              {perfil.ac012 && (
                <span className="ml-auto text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-semibold">
                  AC012
                </span>
              )}
            </div>
          </div>

          {/* Formulario de postulación */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Postular al SAT</h2>

            {/* Selección de categoría */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3">Categoría de Riesgo</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CATEGORIAS.map((cat) => {
                  const active = categoria === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoria(cat.id)}
                      className={`rounded-xl border-2 p-4 text-left transition-all ${
                        active
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 bg-white hover:border-red-200'
                      }`}
                    >
                      <span className={`mb-2 block ${active ? 'text-red-600' : 'text-gray-400'}`}>
                        {cat.icon}
                      </span>
                      <p className={`text-sm font-semibold mb-1 ${active ? 'text-red-700' : 'text-gray-700'}`}>
                        {cat.id}
                      </p>
                      <p className="text-xs text-gray-500 leading-snug">{cat.descripcion}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Justificación */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Justificación — Riesgo {categoria}
              </label>
              <textarea
                rows={5}
                value={justificacion}
                onChange={(e) => setJustificacion(e.target.value)}
                placeholder="Describa brevemente la situación del estudiante que motiva la postulación al programa SAT..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 resize-none focus:outline-none focus:border-red-400 transition-colors"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">
                {justificacion.length} / 2000 caracteres
              </p>
            </div>

            {/* Acciones */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePostular}
                disabled={submitting || !justificacion.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#C0392B' }}
              >
                <UserPlus size={16} />
                {submitting ? 'Enviando...' : 'Postular'}
              </button>
              <button
                type="button"
                onClick={() => navigate(baseUrl)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <PostulacionActions materiaKey={materiaKey} estudianteId={estudianteId} mode="postular" />
      </div>
    </div>
  );
};

export default DocentePostularEstudiantePage;
