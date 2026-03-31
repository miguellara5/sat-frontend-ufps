import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../../lib/axios';

interface EntradaBitacora {
  id: string;
  codigoEstudiante: string;
  nombreEstudiante?: string;
  tipo: string;
  descripcion: string;
  fecha: string;
  autor?: string;
}

export default function FollowupListPage() {
  const navigate = useNavigate();
  const [entradas, setEntradas] = useState<EntradaBitacora[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [codigoBusqueda, setCodigoBusqueda] = useState('');
  const [codigoActivo, setCodigoActivo] = useState('');

  const buscar = () => {
    if (!codigoBusqueda.trim()) return;
    setLoading(true);
    setError('');
    setCodigoActivo(codigoBusqueda.trim());
    apiClient
      .get<EntradaBitacora[]>(`/api/binnacle/${codigoBusqueda.trim()}`)
      .then((r) => setEntradas(r.data))
      .catch(() => setError('No se pudieron cargar las entradas de seguimiento.'))
      .finally(() => setLoading(false));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') buscar();
  };

  const formatFecha = (iso: string) =>
    new Date(iso).toLocaleDateString('es-CO', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-headline font-extrabold text-3xl text-on-surface">Bitácora de Seguimiento</h1>
          <p className="font-body text-on-surface-variant mt-1">Consulta y registra el seguimiento de estudiantes</p>
        </div>
        <button
          onClick={() => navigate('/seguimiento/nuevo')}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label text-sm font-semibold hover:bg-primary/90 transition-colors shadow-elevated"
        >
          <span className="material-symbols-outlined text-base">add</span>
          Nueva entrada
        </button>
      </div>

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant select-none">
            badge
          </span>
          <input
            type="text"
            placeholder="Código del estudiante (ej. 1234567)"
            value={codigoBusqueda}
            onChange={(e) => setCodigoBusqueda(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full pl-12 pr-4 py-3 bg-surface-container-low rounded-xl font-body text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <button
          onClick={buscar}
          className="px-5 py-3 bg-primary text-on-primary rounded-xl font-label text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          Buscar
        </button>
      </div>

      {/* Empty state */}
      {!codigoActivo && (
        <div className="flex flex-col items-center gap-3 py-16 text-on-surface-variant">
          <span className="material-symbols-outlined text-5xl">manage_search</span>
          <p className="font-body text-sm">Ingresa el código de un estudiante para ver su historial.</p>
        </div>
      )}

      {codigoActivo && loading && (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
        </div>
      )}

      {codigoActivo && error && (
        <div className="flex items-center gap-3 px-6 py-6 bg-error-container rounded-xl text-on-error-container">
          <span className="material-symbols-outlined">error</span>
          <p className="font-body text-sm">{error}</p>
        </div>
      )}

      {codigoActivo && !loading && !error && entradas.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-on-surface-variant">
          <span className="material-symbols-outlined text-4xl">assignment</span>
          <p className="font-body text-sm">No hay entradas de seguimiento para este estudiante.</p>
        </div>
      )}

      {!loading && !error && entradas.length > 0 && (
        <div className="space-y-3">
          <p className="font-body text-sm text-on-surface-variant">
            {entradas.length} entrada{entradas.length !== 1 ? 's' : ''} para{' '}
            <span className="font-semibold text-on-surface">{codigoActivo}</span>
          </p>
          {entradas.map((entrada) => (
            <div key={entrada.id} className="bg-surface-container-lowest rounded-xl shadow-card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-base text-primary">edit_note</span>
                    <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">{entrada.tipo}</span>
                  </div>
                  <p className="font-body text-sm text-on-surface leading-relaxed">{entrada.descripcion}</p>
                  {entrada.autor && (
                    <p className="font-body text-xs text-on-surface-variant mt-2">
                      Por: <span className="font-medium">{entrada.autor}</span>
                    </p>
                  )}
                </div>
                <span className="flex-shrink-0 font-body text-xs text-on-surface-variant whitespace-nowrap">
                  {formatFecha(entrada.fecha)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
