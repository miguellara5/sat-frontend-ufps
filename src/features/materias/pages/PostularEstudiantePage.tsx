import { useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { ChevronLeft, GraduationCap, DollarSign, User, Building2, UserPlus } from 'lucide-react';
import { EstudianteCard }  from '../components/EstudianteCard';
import { AccionesGestion } from '../components/AccionesGestion';
import { getEstudianteDetalle } from '../services/estudianteService';
import type { CategoriaRiesgo } from '../types';

interface Categoria {
  id: CategoriaRiesgo;
  icon: React.ReactNode;
  descripcion: string;
}

const CATEGORIAS: Categoria[] = [
  {
    id: 'Académico',
    icon: <GraduationCap size={22} />,
    descripcion: 'Referente al rendimiento y cumplimiento curricular.',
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
    descripcion: 'Relación con servicios y procesos académicos.',
  },
];

export const PostularEstudiantePage = () => {
  const navigate  = useNavigate();
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();

  const [categoria,      setCategoria]      = useState<CategoriaRiesgo>('Académico');
  const [justificacion,  setJustificacion]  = useState('');
  const [submitting,     setSubmitting]     = useState(false);

  if (!materiaId || !estudianteId) return <Navigate to="/materias" replace />;

  const estudiante = getEstudianteDetalle(estudianteId);
  if (!estudiante) return <Navigate to={`/materias/${materiaId}`} replace />;

  const baseUrl = `/materias/${materiaId}/estudiante/${estudianteId}`;

  const handlePostular = async () => {
    if (!justificacion.trim()) return;
    setSubmitting(true);
    // TODO: connect to API
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    navigate(baseUrl);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back */}
      <Link
        to={baseUrl}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a permanencia
      </Link>

      {/* Body */}
      <div className="flex gap-6 items-start">
        {/* Main */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Student header card */}
          <EstudianteCard estudiante={estudiante} />

          {/* Postular form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
            <h2 className="text-xl font-bold text-gray-900">Postular Estudiante</h2>

            {/* Categorías */}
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
                        active
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 bg-white hover:border-red-200 hover:bg-red-50/40'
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

            {/* Actions */}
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
                onClick={() => navigate(baseUrl)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <AccionesGestion mode="postular" materiaId={materiaId} estudianteId={estudianteId} />
      </div>
    </div>
  );
};

export default PostularEstudiantePage;
