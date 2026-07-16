import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stethoscope, CheckCircle2, FileText, BookOpen,
  RefreshCw, AlertCircle, Search,
} from 'lucide-react';
import { followupApi } from '../../../lib/axios';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { PostulacionBackend } from '../../materias/services/postulacionService';
import { Spinner } from '../../../components/ui/Spinner';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { SortIcon } from '../../../components/ui/SortIcon';

function formatDate(iso?: string): string {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('es-CO', { dateStyle: 'medium' });
}

export default function MedicoCasosPage() {
  const navigate = useNavigate();
  const [casos,   setCasos]   = useState<PostulacionBackend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [sortKey,  setSortKey]  = useState<'studentName' | 'createdAt'>('createdAt');
  const [sortDir,  setSortDir]  = useState<'asc' | 'desc'>('desc');

  useEffect(() => { void cargar(); }, []);

  async function cargar() {
    setLoading(true);
    setError('');
    try {
      const r = await followupApi.get<PostulacionBackend[]>(
        API_ENDPOINTS.followup.applicationsGet,
        { params: { servicio: 'MEDICINA', estado: 'ATENDIDO' } },
      );
      setCasos(r.data);
    } catch {
      setError('No se pudieron cargar los casos. Verifica la conexión.');
    } finally {
      setLoading(false);
    }
  }

  const toggleSort = (key: 'studentName' | 'createdAt') => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const busquedaDebounced = useDebouncedValue(busqueda, 250);

  const lista = useMemo(() => {
    const q = busquedaDebounced.trim().toLowerCase();
    const base = q
      ? casos.filter(p =>
          p.studentName?.toLowerCase().includes(q) ||
          p.studentCode.includes(busquedaDebounced))
      : casos;
    return [...base].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'studentName') return (a.studentName ?? '').localeCompare(b.studentName ?? '') * dir;
      return ((a.createdAt ?? '') < (b.createdAt ?? '') ? -1 : 1) * dir;
    });
  }, [casos, busquedaDebounced, sortKey, sortDir]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <RolePageHeader
        title="Mis casos atendidos"
        subtitle="Historial de estudiantes con atención médica completada"
      />

      {/* Barra superior */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o código..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 flex items-center gap-1">
            Ordenar:
            <button onClick={() => toggleSort('studentName')}
              className={`ml-1 hover:text-blue-600 transition-colors ${sortKey === 'studentName' ? 'text-blue-600 font-semibold' : ''}`}>
              Nombre<SortIcon active={sortKey === 'studentName'} dir={sortDir} />
            </button>
            <button onClick={() => toggleSort('createdAt')}
              className={`ml-2 hover:text-blue-600 transition-colors ${sortKey === 'createdAt' ? 'text-blue-600 font-semibold' : ''}`}>
              Fecha<SortIcon active={sortKey === 'createdAt'} dir={sortDir} />
            </button>
          </span>
          <button
            onClick={() => void cargar()}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
          >
            <RefreshCw size={14} /> Actualizar
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl px-5 py-3 flex items-center gap-3">
        <Stethoscope size={18} className="text-blue-600" />
        <p className="text-sm text-blue-700">
          <span className="font-bold">{casos.length}</span>{' '}
          {casos.length === 1 ? 'estudiante atendido' : 'estudiantes atendidos'}
        </p>
      </div>

      {/* Carga / error */}
      {loading && (
        <div className="flex justify-center py-16">
          <Spinner size={32} colorClass="border-t-blue-600" />
        </div>
      )}
      {error && !loading && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-4">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Sin resultados */}
      {!loading && !error && lista.length === 0 && (
        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-10 text-center">
          <CheckCircle2 size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">
            {busqueda
              ? 'No se encontraron casos con ese criterio.'
              : 'Aún no hay estudiantes con atención médica completada.'}
          </p>
        </div>
      )}

      {/* Lista */}
      {!loading && !error && lista.length > 0 && (
        <div className="space-y-3">
          {lista.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                {/* Info del estudiante */}
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                      <CheckCircle2 size={12} /> Atendido
                    </span>
                  </div>
                  <p className="font-semibold text-gray-800">
                    {p.studentName ?? p.studentCode}
                  </p>
                  <p className="text-xs text-gray-500">
                    Código:{' '}
                    <span className="font-medium text-gray-700">{p.studentCode}</span>
                    {p.programCode && (
                      <>
                        {' '}
                        &middot; Programa:{' '}
                        <span className="font-medium text-gray-700">{p.programCode}</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-gray-400">
                    Fecha de atención: {formatDate(p.updatedAt ?? p.createdAt)}
                  </p>
                  {p.reason && (
                    <p className="text-xs text-gray-600 italic mt-0.5">
                      &ldquo;{p.reason}&rdquo;
                    </p>
                  )}
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                  <button
                    onClick={() =>
                      navigate(`/medico/historia-clinica/${p.studentCode}`)
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <FileText size={12} /> Historia clínica
                  </button>
                  <button
                    onClick={() =>
                      navigate(`/medico/bitacora/${p.studentCode}`)
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <BookOpen size={12} /> Bitácora
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

