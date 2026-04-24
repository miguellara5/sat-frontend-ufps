import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, ChevronRight, AlertTriangle, GraduationCap } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { docenteService } from '../services/docenteService';
import type { CursoDocenteUI } from '../types';
import mockCursos from '../mocks/cursos.json';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildMateriaKey(programa: string, codigo: string, grupo: string): string {
  return `${programa}_${codigo}_${grupo}`;
}

function apiCursoToUI(c: {
  codigo: string;
  nombre: string;
  creditos: number;
  semestre: string;
  grupo: string;
  horario?: string;
  codigoDocente?: string;
}, programa: string): CursoDocenteUI {
  return {
    codigo: c.codigo,
    nombre: c.nombre,
    creditos: c.creditos,
    semestre: c.semestre,
    grupo: c.grupo,
    horario: c.horario,
    programa,
    materiaKey: buildMateriaKey(programa, c.codigo, c.grupo),
  };
}

// ─── Componente ───────────────────────────────────────────────────────────────

export const DocenteMateriasPage = () => {
  const user = useAuthStore((s) => s.user);
  const [cursos,   setCursos]   = useState<CursoDocenteUI[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [programa, setPrograma] = useState('');

  useEffect(() => {
    if (!user?.sub) return;

    const fetchCursos = async () => {
      try {
        setLoading(true);
        // 1. Resolver código de docente desde su email institucional
        const perfilRes = await docenteService.getPerfilByEmail(user.sub!);
        const docente   = perfilRes.data;
        const cod       = docente.codigo;

        // 2. Obtener los cursos asignados al docente
        const cursosRes = await docenteService.getCursos(cod);

        // Inferir programa del primer curso (todos deberían ser del mismo programa)
        // GAP: el endpoint no retorna directamente el código de programa por curso
        const prog = cursosRes.data[0]?.codigoDocente ?? '2118';
        setPrograma(prog);

        const ui = cursosRes.data.map((c) => apiCursoToUI(c, prog));
        setCursos(ui);
      } catch {
        // Fallback a datos mock cuando el API no esté disponible
        const prog = '2118';
        setPrograma(prog);
        const ui = (mockCursos as typeof mockCursos).map((c) => apiCursoToUI(c, prog));
        setCursos(ui);
        setError('API no disponible — mostrando datos de ejemplo.');
      } finally {
        setLoading(false);
      }
    };

    fetchCursos();
  }, [user?.sub]);

  // Agrupar por semestre
  const bySemestre = cursos.reduce<Record<string, CursoDocenteUI[]>>((acc, c) => {
    const s = c.semestre || '—';
    acc[s] = [...(acc[s] ?? []), c];
    return acc;
  }, {});

  const semestresSorted = Object.keys(bySemestre).sort((a, b) =>
    Number(a) - Number(b) || a.localeCompare(b),
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Cabecera */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
          Mis Materias
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Grupos asignados en el semestre activo — Programa {programa || '…'}
        </p>
      </div>

      {/* Banner de alerta API */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm">
          <AlertTriangle size={16} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Resumen rápido */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <StatCard label="Grupos asignados" value={cursos.length} icon={<GraduationCap size={18} />} />
        <StatCard label="Semestres" value={semestresSorted.length} icon={<BookOpen size={18} />} />
        <StatCard
          label="Créditos totales"
          value={cursos.reduce((s, c) => s + (c.creditos ?? 0), 0)}
          icon={<Clock size={18} />}
        />
      </div>

      {/* Cursos agrupados por semestre */}
      {cursos.length === 0 ? (
        <div className="py-16 text-center">
          <BookOpen size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-gray-400">No tienes materias asignadas para este semestre.</p>
        </div>
      ) : (
        semestresSorted.map((sem) => (
          <section key={sem}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                Semestre {sem}
              </span>
              <div className="flex-1 border-t border-gray-100" />
              <span className="text-xs text-gray-400">{bySemestre[sem].length} grupo(s)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bySemestre[sem].map((curso) => (
                <Link
                  key={curso.materiaKey}
                  to={`/docente/materias/${curso.materiaKey}`}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-red-200 transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      {/* Código + grupo */}
                      <div className="flex items-center gap-2 mb-1.5">
                        <BookOpen size={13} className="text-gray-400 shrink-0" />
                        <span className="text-xs text-gray-400 font-mono">{curso.codigo}</span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">
                          G{curso.grupo}
                        </span>
                      </div>

                      {/* Nombre */}
                      <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors leading-snug">
                        {curso.nombre}
                      </h3>

                      {/* Metadatos */}
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-gray-500">
                        <span>{curso.creditos} créditos</span>
                        {curso.horario && (
                          <span className="flex items-center gap-1">
                            <Clock size={11} />
                            {curso.horario}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={17} className="text-gray-300 group-hover:text-red-400 shrink-0 mt-1 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

// ─── Subcomponentes ───────────────────────────────────────────────────────────

const StatCard = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex items-center gap-4">
    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500">
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 font-medium">{label}</p>
    </div>
  </div>
);

export default DocenteMateriasPage;
