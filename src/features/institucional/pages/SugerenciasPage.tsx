import { useState, useEffect } from 'react';
import { MessageSquare, Plus, CheckCircle, Clock } from 'lucide-react';
import { sugerenciaService, type Sugerencia, type EstadoSugerencia } from '../services/sugerenciaService';
import { useAuthStore } from '../../../store/authStore';

export default function SugerenciasPage() {
  const user = useAuthStore((s) => s.user);
  const esVicerrector = user?.rol === 'VICERRECTOR';

  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [textoNueva, setTextoNueva] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      let data: Sugerencia[];
      if (!esVicerrector && user?.username) {
        data = await sugerenciaService.listarPorAutor(user.username);
      } else {
        data = await sugerenciaService.listar(
          filtroEstado ? { status: filtroEstado } : undefined
        );
      }
      setSugerencias(data);
    } catch {
      setError('No se pudieron cargar las sugerencias.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, [filtroEstado]);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textoNueva.trim()) return;
    setEnviando(true);
    try {
      await sugerenciaService.crear({
        text: textoNueva.trim(),
        authorCode: user?.username ?? '',
        authorName: user?.nombre ?? user?.username ?? '',
        authorRole: user?.rol ?? '',
      });
      setTextoNueva('');
      setMostrarFormulario(false);
      await cargar();
    } catch {
      setError('Error al enviar la sugerencia.');
    } finally {
      setEnviando(false);
    }
  };

  const handleMarcarRevisada = async (id: string) => {
    try {
      await sugerenciaService.marcarRevisada(id);
      await cargar();
    } catch {
      setError('Error al actualizar la sugerencia.');
    }
  };

  const badgeEstado = (estado: EstadoSugerencia) =>
    estado === 'REVIEWED' ? (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">
        <CheckCircle size={12} /> Revisada
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">
        <Clock size={12} /> Pendiente
      </span>
    );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-blue-600" size={28} />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Sugerencias</h1>
            <p className="text-sm text-gray-500">
              {esVicerrector
                ? 'Gestiona las sugerencias enviadas por el equipo'
                : 'Envía sugerencias o retroalimentación al vicerrector'}
            </p>
          </div>
        </div>
        {!esVicerrector && (
          <button
            onClick={() => setMostrarFormulario((v) => !v)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Nueva sugerencia
          </button>
        )}
      </div>

      {/* Formulario nueva sugerencia */}
      {mostrarFormulario && (
        <form
          onSubmit={handleEnviar}
          className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3"
        >
          <label className="block text-sm font-medium text-gray-700">
            Escribe tu sugerencia o retroalimentación
          </label>
          <textarea
            value={textoNueva}
            onChange={(e) => setTextoNueva(e.target.value)}
            rows={4}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Describe tu sugerencia..."
            required
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setMostrarFormulario(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {enviando ? 'Enviando...' : 'Enviar'}
            </button>
          </div>
        </form>
      )}

      {/* Filtro de estado (solo vicerrector) */}
      {esVicerrector && (
        <div className="mb-4 flex gap-2">
          {(['', 'PENDING', 'REVIEWED'] as const).map((e) => (
            <button
              key={e}
              onClick={() => setFiltroEstado(e)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtroEstado === e
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {e === '' ? 'Todas' : e === 'PENDING' ? 'Pendientes' : 'Revisadas'}
            </button>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
          Cargando...
        </div>
      ) : sugerencias.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-gray-400 gap-2">
          <MessageSquare size={36} className="opacity-30" />
          <p className="text-sm">No hay sugerencias{filtroEstado ? ` con estado "${filtroEstado}"` : ''}.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sugerencias.map((s) => (
            <div
              key={s.id}
              className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-gray-800 text-sm flex-1">{s.text}</p>
                {badgeEstado(s.status)}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                <span>
                  {s.authorName} · {s.authorRole}
                </span>
                <span>{new Date(s.createdAt).toLocaleDateString('es-CO')}</span>
              </div>
              {esVicerrector && s.status === 'PENDING' && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleMarcarRevisada(s.id)}
                    className="flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <CheckCircle size={12} />
                    Marcar como revisada
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [textoNueva, setTextoNueva] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await sugerenciaService.listar({
        autorCodigo: esVicerrector ? undefined : (user?.username ?? ''),
        rol: user?.rol ?? '',
        estado: filtroEstado || undefined,
      });
      setSugerencias(data);
    } catch {
      setError('No se pudieron cargar las sugerencias.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, [filtroEstado]);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textoNueva.trim()) return;
    setEnviando(true);
    try {
      await sugerenciaService.crear({
        texto: textoNueva.trim(),
        autorCodigo: user?.username ?? '',
        autorNombre: user?.nombre ?? user?.username ?? '',
        autorRol: user?.rol ?? '',
      });
      setTextoNueva('');
      setMostrarFormulario(false);
      await cargar();
    } catch {
      setError('Error al enviar la sugerencia.');
    } finally {
      setEnviando(false);
    }
  };

  const handleMarcarRevisada = async (id: string) => {
    try {
      const actualizada = await sugerenciaService.marcarRevisada(id);
      setSugerencias((prev) => prev.map((s) => (s.id === id ? actualizada : s)));
    } catch {
      setError('Error al actualizar la sugerencia.');
    }
  };

  const badgeEstado = (estado: EstadoSugerencia) =>
    estado === 'REVISADA' ? (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 font-medium">
        <CheckCircle size={12} /> Revisada
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 font-medium">
        <Clock size={12} /> Pendiente
      </span>
    );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-blue-600" size={28} />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Sugerencias</h1>
            <p className="text-sm text-gray-500">
              {esVicerrector
                ? 'Gestiona las sugerencias enviadas por el equipo'
                : 'Envía sugerencias o retroalimentación al vicerrector'}
            </p>
          </div>
        </div>
        {!esVicerrector && (
          <button
            onClick={() => setMostrarFormulario((v) => !v)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus size={16} />
            Nueva sugerencia
          </button>
        )}
      </div>

      {/* Formulario nueva sugerencia */}
      {mostrarFormulario && (
        <form
          onSubmit={handleEnviar}
          className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3"
        >
          <label className="block text-sm font-medium text-gray-700">
            Escribe tu sugerencia o retroalimentación
          </label>
          <textarea
            value={textoNueva}
            onChange={(e) => setTextoNueva(e.target.value)}
            rows={4}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Describe tu sugerencia..."
            required
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setMostrarFormulario(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {enviando ? 'Enviando...' : 'Enviar'}
            </button>
          </div>
        </form>
      )}

      {/* Filtro de estado (solo vicerrector) */}
      {esVicerrector && (
        <div className="mb-4 flex gap-2">
          {(['', 'PENDIENTE', 'REVISADA'] as const).map((e) => (
            <button
              key={e}
              onClick={() => setFiltroEstado(e)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filtroEstado === e
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {e === '' ? 'Todas' : e === 'PENDIENTE' ? 'Pendientes' : 'Revisadas'}
            </button>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
          Cargando...
        </div>
      ) : sugerencias.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-gray-400 gap-2">
          <MessageSquare size={36} className="opacity-30" />
          <p className="text-sm">No hay sugerencias{filtroEstado ? ` con estado "${filtroEstado}"` : ''}.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sugerencias.map((s) => (
            <div
              key={s.id}
              className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-gray-800 text-sm flex-1">{s.texto}</p>
                {badgeEstado(s.estado)}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                <span>
                  {s.autorNombre} · {s.autorRol}
                </span>
                <span>{new Date(s.fechaCreacion).toLocaleDateString('es-CO')}</span>
              </div>
              {esVicerrector && s.estado === 'PENDIENTE' && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleMarcarRevisada(s.id)}
                    className="flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <CheckCircle size={12} />
                    Marcar como revisada
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
