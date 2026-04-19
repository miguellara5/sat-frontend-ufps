import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../../lib/axios';

interface EntradaBitacora {
  id: string;
  student: string;
  text: string;
  role: string;
  createdAt?: string;
  fecha?: string;
}

function parseTipo(text: string): { tipo: string; descripcion: string } {
  const match = text.match(/^\[([^\]]+)\]\s*(.*)/s);
  if (match) return { tipo: match[1], descripcion: match[2] };
  return { tipo: '', descripcion: text };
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
      .get<EntradaBitacora[]>(`/api/v1/binnacle/${codigoBusqueda.trim()}`)
      .then((r) => setEntradas(r.data))
      .catch(() => setError('No se pudieron cargar las entradas de seguimiento.'))
      .finally(() => setLoading(false));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') buscar();
  };

  const formatFecha = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('es-CO', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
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
          {entradas.map((entrada) => {
            const { tipo, descripcion } = parseTipo(entrada.text);
            const fechaDisplay = formatFecha(entrada.createdAt ?? entrada.fecha);
            return (
              <div key={entrada.id} className="bg-surface-container-lowest rounded-xl shadow-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="material-symbols-outlined text-base text-primary">edit_note</span>
                      {tipo && (
                        <span className="font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide">
                          {tipo.replace('_', ' ')}
                        </span>
                      )}
                      <span className="px-2 py-0.5 bg-surface-container rounded-full font-label text-xs text-on-surface-variant">
                        {entrada.role}
                      </span>
                    </div>
                    <p className="font-body text-sm text-on-surface leading-relaxed">{descripcion || entrada.text}</p>
                  </div>
                  <span className="flex-shrink-0 font-body text-xs text-on-surface-variant whitespace-nowrap">
                    {fechaDisplay}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
