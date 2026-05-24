import { useEffect, useMemo, useState } from 'react';
import { useParams, useLocation, Link, Navigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { RiskSummaryCards }      from '../components/RiskSummaryCards';
import { EstudiantesTable }      from '../components/EstudiantesTable';
import { LoadingState }          from '../../../components/feedback/LoadingState';
import type { Materia, EstudianteMateria, NivelRiesgo } from '../types';
import { siaDocenteService }     from '../services/siaDocenteService';
import { riesgoService }         from '../../alerts/services/riesgoService';
import { useAuthStore }          from '../../../store/authStore';

/** Parsea el id compuesto "codCarMat-codMatMat-grupo" en sus tres partes. */
function parseId(id: string): [string, string, string] | null {
  const parts = id.split('-');
  if (parts.length < 3) return null;
  // El grupo es el último segmento; el código de materia puede tener letras (p. ej. "AC012")
  const grupo     = parts[parts.length - 1];
  const codCarMat = parts[0];
  const codMatMat = parts.slice(1, parts.length - 1).join('-');
  return [codCarMat, codMatMat, grupo];
}

const NIVEL_MAP: Record<string, NivelRiesgo> = {
  ROJO:     'Crítico',
  NARANJA:  'Moderado',
  AMARILLO: 'Leve',
  VERDE:    null,
};

const PERIODO = '2026-I';

export const MateriaDetallePage = () => {
  const { id }                     = useParams<{ id: string }>();
  const location                   = useLocation();
  const materiaState                = (location.state as { materia?: Materia } | null)?.materia;
  const email                      = useAuthStore((s) => s.user?.username ?? '');

  const [materia, setMateria]         = useState<Materia | undefined>(materiaState);
  const [estudiantes, setEstudiantes] = useState<EstudianteMateria[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);

  const parsed = id ? parseId(id) : null;

  // Cuando se vuelve atrás desde el perfil de un estudiante, location.state ya no
  // trae la materia. En ese caso se recupera desde la API del SIA.
  useEffect(() => {
    if (materia || !email || !id) return;
    siaDocenteService.getCursosDocente(email)
      .then((cursos) => {
        const found = cursos.find((c) => c.id === id);
        if (found) setMateria(found);
      })
      .catch(() => { /* silencioso */ });
  }, [materia, email, id]);

  useEffect(() => {
    if (!parsed || !email) return;
    const [codCarMat, codMatMat, grupo] = parsed;
    setLoading(true);
    setError(null);

    const siaPromise = siaDocenteService.getEstudiantesEnCurso(codCarMat, codMatMat, grupo);

    siaPromise
      .then(async (siaEsts) => {

        // Los estudiantes ya vienen con nivelRiesgo calculado desde el SIA
        // (ver siaDocenteService.ts → estudianteEnCursoToEstudianteMateria).
        // El snapshot de MongoDB se usa como fuente secundaria (override) cuando está disponible,
        // para mantener consistencia con el cálculo oficial del alerts-service.

        // Intentar enriquecer con snapshot (falla silenciosamente si el backend no está disponible).
        await riesgoService.sync(codCarMat, PERIODO).catch(() => null);
        const snapshot = await riesgoService.porPrograma(codCarMat, PERIODO).catch(() => null);

        if (!snapshot || snapshot.estudiantes.length === 0) {
          // Sin snapshot: mostrar los niveles ya calculados desde el SIA directamente
          setEstudiantes(siaEsts);
          return;
        }

        // Override: si el snapshot tiene datos, usar el nivel oficial del backend.
        // AC012 es exclusivo: si snap.esAc012 = true el nivel ES 'AC012', sin nivel académico.
        const enriched = siaEsts.map((est) => {
          const snap = snapshot.estudiantes.find(
            (s) => s.codigoEstudiante === est.codigo || s.documento === est.codigo,
          );
          if (!snap) return est; // mantener el nivel calculado localmente
          const nivel: NivelRiesgo = snap.esAc012
            ? 'AC012'
            : (NIVEL_MAP[snap.nivelRiesgo] ?? null);
          return { ...est, nivelRiesgo: nivel, esAc012: snap.esAc012 };
        });

        setEstudiantes(enriched);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : 'Error al cargar estudiantes');
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, email]);

  const counts = useMemo(() => ({
    total:    estudiantes.length,
    leve:     estudiantes.filter((e) => e.nivelRiesgo === 'Leve').length,
    moderado: estudiantes.filter((e) => e.nivelRiesgo === 'Moderado').length,
    critico:  estudiantes.filter((e) => e.nivelRiesgo === 'Crítico').length,
    // AC012 es nivel propio - contarlo por nivelRiesgo, no por esAc012
    ac012:    estudiantes.filter((e) => e.nivelRiesgo === 'AC012').length,
  }), [estudiantes]);

  if (!id || !parsed) return <Navigate to="/materias" replace />;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Back */}
      <Link
        to="/materias"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver a materias
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold leading-tight" style={{ color: '#C0392B' }}>
          {materia?.nombre ?? parsed[1]}
        </h1>
        <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">Grupo {materia?.grupo ?? parsed[2]}</span>
          <span className="text-gray-300">|</span>
          <span>Semestre {materia?.semestre ?? '2026-I'}</span>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Cargando estudiantes..." />
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 px-6 py-5 text-sm text-red-700">
          No se pudo conectar con el backend: {error}
        </div>
      ) : (
        <>
          {/* Risk summary cards */}
          <RiskSummaryCards counts={counts} />

          {/* Students table */}
          <EstudiantesTable
            estudiantes={estudiantes}
            materiaId={id}
          />
        </>
      )}
    </div>
  );
};

export default MateriaDetallePage;
