import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, CheckCircle2, XCircle, ClipboardList, Search, RefreshCw } from 'lucide-react';
import { usePostulacionesStore } from '../../../store/postulacionesStore';
import { postulacionService } from '../../materias/services/postulacionService';
import { Badge } from '../../../components/ui/Badge';
import type { EstadoPostulacion, Postulacion } from '../../materias/types';
import type { BadgeColor } from '../../../components/ui/Badge';

type Filtro = 'TODAS' | EstadoPostulacion;

const ESTADO_CFG: Record<EstadoPostulacion, { color: BadgeColor; Icon: React.ElementType }> = {
  PENDIENTE: { color: 'amber', Icon: Clock },
  APROBADA:  { color: 'green', Icon: CheckCircle2 },
  RECHAZADA: { color: 'red',   Icon: XCircle },
};

function dateStr(ts: number) {
  return new Date(ts).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const PostulacionesListPage = () => {
  const localPostulaciones = usePostulacionesStore((s) => s.postulaciones);
  const [apiPostulaciones, setApiPostulaciones] = useState<Postulacion[]>([]);
  const [loadingApi, setLoadingApi]             = useState(true); // true initial — el efecto carga al montar
  const [filtro, setFiltro]                     = useState<Filtro>('TODAS');
  const [busqueda, setBusqueda]                 = useState('');

  const fetchApi = () => {
    postulacionService
      .listar()
      .then((data) => {
        setApiPostulaciones(data);
        setLoadingApi(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingApi(false);
      });
  };

  useEffect(() => { fetchApi(); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- fetchApi es estable (no deps externos)

  // Merge: API tiene prioridad; las locales que no están en la API se muestran igual (offline)
  const apiIds = new Set(apiPostulaciones.map((p) => p.id));
  const postulaciones: Postulacion[] = [
    ...apiPostulaciones,
    ...localPostulaciones.filter((p) => !apiIds.has(p.id)),
  ];

  const visible = postulaciones
    .filter((p) => filtro === 'TODAS' || p.estado === filtro)
    .filter((p) => {
      if (!busqueda.trim()) return true;
      const q = busqueda.toLowerCase();
      return (
        p.estudianteNombres.toLowerCase().includes(q) ||
        p.estudianteApellidos.toLowerCase().includes(q) ||
        p.estudianteCodigo.includes(q) ||
        p.materiaNombre.toLowerCase().includes(q) ||
        p.docenteNombre.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.fechaPostulacion - a.fechaPostulacion);

  const counts: Record<Filtro, number> = {
    TODAS:     postulaciones.length,
    PENDIENTE: postulaciones.filter((p) => p.estado === 'PENDIENTE').length,
    APROBADA:  postulaciones.filter((p) => p.estado === 'APROBADA').length,
    RECHAZADA: postulaciones.filter((p) => p.estado === 'RECHAZADA').length,
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>Postulaciones</h1>
          <p className="text-sm text-gray-500 mt-1">
            Solicitudes de permanencia enviadas por los docentes de tu carrera
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setLoadingApi(true); fetchApi(); }}
          disabled={loadingApi}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:border-red-300 hover:text-red-600 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={loadingApi ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {(['TODAS', 'PENDIENTE', 'APROBADA', 'RECHAZADA'] as Filtro[]).map((f) => (
          <button key={f} onClick={() => setFiltro(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
              filtro === f
                ? 'text-white border-transparent'
                : 'bg-white border-gray-200 text-gray-600 hover:border-red-300'
            }`}
            style={filtro === f ? { backgroundColor: '#C0392B' } : {}}>
            {f === 'TODAS' ? 'Todas' : f.charAt(0) + f.slice(1).toLowerCase()} ({counts[f]})
          </button>
        ))}
      </div>

      {/* Búsqueda */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por estudiante, materia o docente..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-red-400"
        />
      </div>

      {/* Lista */}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ClipboardList size={48} className="text-gray-200 mb-4" />
          <p className="text-gray-400 text-sm">
            {postulaciones.length === 0
              ? 'Aún no hay postulaciones en tu carrera'
              : 'No hay resultados para los filtros aplicados'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((p: Postulacion) => {
            const cfg = ESTADO_CFG[p.estado];
            return (
              <Link key={p.id} to={`/director/postulaciones/${p.id}`}
                className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 hover:shadow-md hover:border-red-200 transition-all group">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  p.estado === 'PENDIENTE' ? 'bg-amber-50' : p.estado === 'APROBADA' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <cfg.Icon size={18} className={
                    p.estado === 'PENDIENTE' ? 'text-amber-500' : p.estado === 'APROBADA' ? 'text-green-500' : 'text-red-500'
                  } />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-red-700 transition-colors">
                    {p.estudianteApellidos}, {p.estudianteNombres}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    {p.materiaNombre} · Grupo {p.materiaGrupo} · {p.docenteNombre}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge color={cfg.color}>{p.estado}</Badge>
                    <span className="text-xs text-gray-400">{p.categoria}</span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{dateStr(p.fechaPostulacion)}</span>
                  </div>
                </div>

                <ChevronRight size={18} className="text-gray-300 group-hover:text-red-400 shrink-0 transition-colors" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PostulacionesListPage;
