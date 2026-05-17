import { useState, useEffect } from 'react';
import { Calendar, Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import {
  actividadService,
  type Actividad,
  type TipoActividad,
  type CrearActividadPayload,
} from '../services/actividadService';
import { useAuthStore } from '../../../store/authStore';

const TIPOS: TipoActividad[] = ['REUNION', 'EVENTO', 'CAPACITACION', 'OTRO'];
const TIPO_LABELS: Record<TipoActividad, string> = {
  REUNION: 'Reunión',
  EVENTO: 'Evento',
  CAPACITACION: 'Capacitación',
  OTRO: 'Otro',
};

const TIPO_COLORS: Record<TipoActividad, string> = {
  REUNION: 'bg-blue-100 text-blue-700',
  EVENTO: 'bg-purple-100 text-purple-700',
  CAPACITACION: 'bg-green-100 text-green-700',
  OTRO: 'bg-gray-100 text-gray-600',
};

interface FormState {
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  lugar: string;
  tipo: TipoActividad;
}

const FORM_EMPTY: FormState = {
  titulo: '',
  descripcion: '',
  fecha: '',
  hora: '',
  lugar: '',
  tipo: 'REUNION',
};

export default function ActividadesPage() {
  const user = useAuthStore((s) => s.user);

  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroTipo, setFiltroTipo] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Formulario crear / editar
  const [modoFormulario, setModoFormulario] = useState<'ninguno' | 'crear' | 'editar'>('ninguno');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(FORM_EMPTY);
  const [guardando, setGuardando] = useState(false);

  // Confirmación eliminar
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await actividadService.listar(
        filtroTipo ? (filtroTipo as TipoActividad) : undefined
      );
      // Ordenar por fecha descendente
      data.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
      setActividades(data);
    } catch {
      setError('No se pudieron cargar las actividades.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, [filtroTipo]);

  const abrirCrear = () => {
    setForm(FORM_EMPTY);
    setEditandoId(null);
    setModoFormulario('crear');
  };

  const abrirEditar = (a: Actividad) => {
    setForm({
      titulo:      a.titulo ?? '',
      descripcion: a.descripcion ?? '',
      fecha:       a.fecha ?? '',
      hora:        a.hora ?? '',
      lugar:       a.lugar ?? '',
      tipo:        a.tipo,
    });
    setEditandoId(a.id);
    setModoFormulario('editar');
  };

  const cerrarFormulario = () => {
    setModoFormulario('ninguno');
    setEditandoId(null);
    setForm(FORM_EMPTY);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      if (modoFormulario === 'crear') {
        const payload: CrearActividadPayload = {
          ...form,
          creadoPorCodigo: user?.username ?? '',
          creadoPorNombre: user?.nombre ?? user?.username ?? '',
          creadoPorRol:    user?.rol ?? '',
        };
        await actividadService.crear(payload);
      } else if (modoFormulario === 'editar' && editandoId) {
        await actividadService.actualizar(editandoId, form);
      }
      cerrarFormulario();
      await cargar();
    } catch {
      setError('Error al guardar la actividad.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id: string) => {
    try {
      await actividadService.eliminar(id);
      setEliminandoId(null);
      await cargar();
    } catch {
      setError('Error al eliminar la actividad.');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="text-blue-600" size={28} />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Actividades</h1>
            <p className="text-sm text-gray-500">Reuniones, eventos y capacitaciones institucionales</p>
          </div>
        </div>
        <button
          onClick={abrirCrear}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Nueva actividad
        </button>
      </div>

      {/* Filtros de tipo */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setFiltroTipo('')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            filtroTipo === '' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Todas
        </button>
        {TIPOS.map((t) => (
          <button
            key={t}
            onClick={() => setFiltroTipo(t)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filtroTipo === t ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {TIPO_LABELS[t]}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center justify-between">
          {error}
          <button onClick={() => setError(null)}><X size={14} /></button>
        </div>
      )}

      {/* Formulario */}
      {modoFormulario !== 'ninguno' && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-gray-700 mb-4">
            {modoFormulario === 'crear' ? 'Nueva actividad' : 'Editar actividad'}
          </h2>
          <form onSubmit={handleGuardar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Título */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Título *</label>
              <input
                required
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Nombre de la actividad"
              />
            </div>
            {/* Descripción */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
              <textarea
                rows={3}
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Detalles de la actividad"
              />
            </div>
            {/* Fecha */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha *</label>
              <input
                type="date"
                required
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            {/* Hora */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Hora</label>
              <input
                type="time"
                value={form.hora}
                onChange={(e) => setForm({ ...form, hora: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            {/* Lugar */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Lugar</label>
              <input
                value={form.lugar}
                onChange={(e) => setForm({ ...form, lugar: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Sala, campus, virtual…"
              />
            </div>
            {/* Tipo */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoActividad })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>{TIPO_LABELS[t]}</option>
                ))}
              </select>
            </div>
            {/* Botones */}
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={cerrarFormulario}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <Check size={14} />
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-400 text-sm">Cargando...</div>
      ) : actividades.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-gray-400 gap-2">
          <Calendar size={36} className="opacity-30" />
          <p className="text-sm">No hay actividades registradas.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {actividades.map((a) => (
            <div key={a.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TIPO_COLORS[a.tipo]}`}>
                      {TIPO_LABELS[a.tipo]}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-800 truncate">{a.titulo}</h3>
                  </div>
                  {a.descripcion && (
                    <p className="text-xs text-gray-500 mb-1">{a.descripcion}</p>
                  )}
                  <p className="text-xs text-gray-400">
                    📅 {a.fecha}{a.hora ? ` · 🕐 ${a.hora}` : ''}{a.lugar ? ` · 📍 ${a.lugar}` : ''}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Creado por {a.creadoPorNombre} ({a.creadoPorRol})
                  </p>
                </div>
                {/* Acciones */}
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => abrirEditar(a)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Pencil size={14} />
                  </button>
                  {eliminandoId === a.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEliminar(a.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg text-xs font-medium"
                      >
                        Confirmar
                      </button>
                      <button
                        onClick={() => setEliminandoId(null)}
                        className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEliminandoId(a.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Eliminar"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
