import { useState, useEffect, useRef } from 'react';
import {
  Calendar, Plus, Pencil, Trash2, X, Check,
  Power, PowerOff, Clock, MapPin, Users, Download,
  UserCheck, AlertTriangle, Globe, BookOpen,
} from 'lucide-react';
import {
  actividadService,
  type Actividad,
  type TipoActividad,
  type TipoRiesgo,
  type NivelRiesgo,
  type CrearActividadPayload,
  type ReprogramarActividadPayload,
  type AsistenteActividad,
} from '../services/actividadService';
import { useAuthStore } from '../../../store/authStore';

// ── Constantes ───────────────────────────────────────────────────────────────

const TIPO_RIESGO_CFG: { value: TipoRiesgo; label: string; icon: React.ElementType; bg: string; text: string }[] = [
  { value: 'ACADEMICO', label: 'Riesgo Académico', icon: BookOpen, bg: 'bg-blue-100',   text: 'text-blue-700'   },
  { value: 'GLOBAL',    label: 'Riesgo Global',    icon: Globe,    bg: 'bg-purple-100', text: 'text-purple-700' },
];

const NIVEL_RIESGO_CFG: { value: NivelRiesgo; label: string; dot: string; badge: string }[] = [
  { value: 'LEVE',     label: 'Leve',     dot: 'bg-yellow-400', badge: 'bg-yellow-100 text-yellow-700' },
  { value: 'MODERADO', label: 'Moderado', dot: 'bg-orange-400', badge: 'bg-orange-100 text-orange-700' },
  { value: 'CRITICO',  label: 'Crítico',  dot: 'bg-red-500',    badge: 'bg-red-100 text-red-700'       },
  { value: 'AC012',    label: 'AC012',    dot: 'bg-gray-700',   badge: 'bg-gray-900 text-white'        },
];

const TIPO_ACT_CFG: { value: TipoActividad; label: string }[] = [
  { value: 'MEETING',  label: 'Reunión'       },
  { value: 'EVENT',    label: 'Evento'        },
  { value: 'TRAINING', label: 'Capacitación'  },
  { value: 'OTHER',    label: 'Otro'          },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function nivelBadge(nivel?: NivelRiesgo) {
  const cfg = NIVEL_RIESGO_CFG.find((n) => n.value === nivel);
  if (!cfg) return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function tipoRiesgoBadge(tipo?: TipoRiesgo) {
  const cfg = TIPO_RIESGO_CFG.find((t) => t.value === tipo);
  if (!cfg) return null;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <Icon size={11} />
      {cfg.label}
    </span>
  );
}

function esActividadPasada(a: Actividad): boolean {
  const hoy = new Date().toISOString().slice(0, 10);
  return a.date < hoy;
}

// ── Tipos del formulario ─────────────────────────────────────────────────────

interface FormState {
  title:       string;
  description: string;
  date:        string;
  time:        string;
  location:    string;
  type:        TipoActividad;
  tipoRiesgo:  TipoRiesgo | '';
  nivelRiesgo: NivelRiesgo | '';
}

const FORM_EMPTY: FormState = {
  title: '', description: '', date: '', time: '',
  location: '', type: 'EVENT', tipoRiesgo: '', nivelRiesgo: '',
};

interface ReprogramarState {
  date:     string;
  time:     string;
  location: string;
}

// ── Componente principal ─────────────────────────────────────────────────────

export default function ActividadesPage() {
  const user = useAuthStore((s) => s.user);

  const [actividades, setActividades]     = useState<Actividad[]>([]);
  const [loading, setLoading]             = useState(true);
  const [tab, setTab]                     = useState<'activas' | 'historial'>('activas');
  const [error, setError]                 = useState<string | null>(null);
  const [successMsg, setSuccessMsg]       = useState<string | null>(null);

  // ── Formulario crear / editar ─────────────────────────────────────────────
  const [modoForm, setModoForm]           = useState<'ninguno' | 'crear' | 'editar'>('ninguno');
  const [editandoId, setEditandoId]       = useState<string | null>(null);
  const [form, setForm]                   = useState<FormState>(FORM_EMPTY);
  const [guardando, setGuardando]         = useState(false);

  // ── Reprogramar ───────────────────────────────────────────────────────────
  const [reprogramandoId, setReprogramandoId] = useState<string | null>(null);
  const [reprForm, setReprForm]               = useState<ReprogramarState>({ date: '', time: '', location: '' });
  const [guardandoRepr, setGuardandoRepr]     = useState(false);

  // ── Confirmación eliminar ─────────────────────────────────────────────────
  const [eliminandoId, setEliminandoId]   = useState<string | null>(null);

  // ── Asistencia ────────────────────────────────────────────────────────────
  const [asistenciaActId, setAsistenciaActId]     = useState<string | null>(null);
  const [asistentes, setAsistentes]               = useState<AsistenteActividad[]>([]);
  const [loadingAsistentes, setLoadingAsistentes] = useState(false);
  const [nuevoCodigo, setNuevoCodigo]             = useState('');
  const [registrando, setRegistrando]             = useState(false);

  const successTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    if (successTimeout.current) clearTimeout(successTimeout.current);
    successTimeout.current = setTimeout(() => setSuccessMsg(null), 4000);
  };

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await actividadService.listar();
      data.sort((a, b) => (a.date < b.date ? 1 : -1));
      setActividades(data);
    } catch {
      setError('No se pudieron cargar las actividades.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  // ── Filtro por pestaña ────────────────────────────────────────────────────
  const activas   = actividades.filter((a) => a.activo  && !esActividadPasada(a));
  const historial = actividades.filter((a) => !a.activo || esActividadPasada(a));
  const lista     = tab === 'activas' ? activas : historial;

  // ── Formulario crear/editar ───────────────────────────────────────────────
  const abrirCrear = () => {
    setForm(FORM_EMPTY); setEditandoId(null); setModoForm('crear');
  };

  const abrirEditar = (a: Actividad) => {
    setForm({
      title:       a.title ?? '',
      description: a.description ?? '',
      date:        a.date ?? '',
      time:        a.time ?? '',
      location:    a.location ?? '',
      type:        a.type,
      tipoRiesgo:  a.tipoRiesgo ?? '',
      nivelRiesgo: a.nivelRiesgo ?? '',
    });
    setEditandoId(a.id); setModoForm('editar');
  };

  const cerrarForm = () => { setModoForm('ninguno'); setEditandoId(null); setForm(FORM_EMPTY); };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true); setError(null);
    try {
      const payload = {
        title:       form.title,
        description: form.description || undefined,
        date:        form.date,
        time:        form.time || undefined,
        location:    form.location || undefined,
        type:        form.type,
        tipoRiesgo:  (form.tipoRiesgo as TipoRiesgo) || undefined,
        nivelRiesgo: (form.nivelRiesgo as NivelRiesgo) || undefined,
      };
      if (modoForm === 'crear') {
        const full: CrearActividadPayload = {
          ...payload,
          creatorCode: user?.username ?? '',
          creatorName: user?.nombre ?? user?.username ?? '',
          creatorRole: user?.rol ?? '',
        };
        await actividadService.crear(full);
        showSuccess('Actividad creada. Se notificará a los estudiantes por correo.');
      } else if (modoForm === 'editar' && editandoId) {
        await actividadService.actualizar(editandoId, payload);
        showSuccess('Actividad actualizada correctamente.');
      }
      cerrarForm(); await cargar();
    } catch {
      setError('Error al guardar la actividad.');
    } finally {
      setGuardando(false);
    }
  };

  // ── Activar / Desactivar ─────────────────────────────────────────────────
  const handleToggleActivo = async (a: Actividad) => {
    try {
      if (a.activo) {
        await actividadService.desactivar(a.id);
        showSuccess('Actividad desactivada.');
      } else {
        await actividadService.activar(a.id);
        showSuccess('Actividad activada.');
      }
      await cargar();
    } catch {
      setError('Error al cambiar el estado de la actividad.');
    }
  };

  // ── Eliminar ──────────────────────────────────────────────────────────────
  const handleEliminar = async (id: string) => {
    try {
      await actividadService.eliminar(id);
      setEliminandoId(null);
      showSuccess('Actividad eliminada.');
      await cargar();
    } catch {
      setError('Error al eliminar la actividad.');
    }
  };

  // ── Reprogramar ───────────────────────────────────────────────────────────
  const abrirReprogramar = (a: Actividad) => {
    setReprForm({ date: a.date, time: a.time ?? '', location: a.location ?? '' });
    setReprogramandoId(a.id);
  };

  const handleReprogramar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reprogramandoId) return;
    setGuardandoRepr(true); setError(null);
    try {
      const payload: ReprogramarActividadPayload = {
        date:     reprForm.date     || undefined,
        time:     reprForm.time     || undefined,
        location: reprForm.location || undefined,
      };
      await actividadService.reprogramar(reprogramandoId, payload);
      setReprogramandoId(null);
      showSuccess('Actividad reprogramada. Se notificará a los invitados por correo.');
      await cargar();
    } catch {
      setError('Error al reprogramar la actividad.');
    } finally {
      setGuardandoRepr(false);
    }
  };

  // ── Asistencia ────────────────────────────────────────────────────────────
  const abrirAsistencia = async (id: string) => {
    setAsistenciaActId(id); setAsistentes([]); setLoadingAsistentes(true); setNuevoCodigo('');
    try {
      const data = await actividadService.getAsistentes(id);
      setAsistentes(data);
    } catch {
      /* fallback vacío */
    } finally {
      setLoadingAsistentes(false);
    }
  };

  const handleRegistrarAsistencia = async () => {
    if (!asistenciaActId || !nuevoCodigo.trim()) return;
    setRegistrando(true);
    try {
      await actividadService.registrarAsistencia(asistenciaActId, nuevoCodigo.trim());
      setNuevoCodigo('');
      const data = await actividadService.getAsistentes(asistenciaActId);
      setAsistentes(data);
    } catch {
      setError('Error al registrar asistencia.');
    } finally {
      setRegistrando(false);
    }
  };

  const descargarAsistenciaPDF = () => {
    const act = actividades.find((a) => a.id === asistenciaActId);
    const rows = asistentes
      .map((a) => `<tr><td>${a.codigoEstudiante}</td><td>${a.nombre ?? ''} ${a.apellido ?? ''}</td></tr>`)
      .join('');
    const html = `<html><head><meta charset="utf-8"/><title>Asistencia</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#f5f5f5}</style></head><body><h2>Lista de asistentes</h2><h3>${act?.title ?? ''}</h3><p>Fecha: ${act?.date ?? ''} ${act?.time ?? ''} &nbsp;|&nbsp; Lugar: ${act?.location ?? 'No definido'}</p><table><thead><tr><th>Código</th><th>Nombre</th></tr></thead><tbody>${rows}</tbody></table><p>Total asistentes: <strong>${asistentes.length}</strong></p></body></html>`;
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); win.print(); }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  const actividadActual = actividades.find((a) => a.id === asistenciaActId);

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-1">

      {/* Encabezado */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50">
            <Calendar className="text-red-600" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Actividades</h1>
            <p className="text-sm text-gray-500">Gestión de actividades de acompañamiento institucional</p>
          </div>
        </div>
        <button
          onClick={abrirCrear}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors"
          style={{ backgroundColor: '#C0392B' }}
        >
          <Plus size={16} />
          Nueva actividad
        </button>
      </div>

      {/* Mensajes */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between">
          <span className="flex items-center gap-2"><AlertTriangle size={14} />{error}</span>
          <button onClick={() => setError(null)}><X size={14} /></button>
        </div>
      )}
      {successMsg && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center gap-2">
          <Check size={14} />{successMsg}
        </div>
      )}

      {/* ── Modal Reprogramar ─────────────────────────────────────────────── */}
      {reprogramandoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <Clock size={18} className="text-orange-500" /> Reprogramar actividad
              </h2>
              <button onClick={() => setReprogramandoId(null)}><X size={18} className="text-gray-400" /></button>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              Al guardar, se enviará notificación por correo a los invitados con los nuevos datos.
            </p>
            <form onSubmit={handleReprogramar} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nueva fecha</label>
                  <input type="date" value={reprForm.date}
                    onChange={(e) => setReprForm({ ...reprForm, date: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nueva hora</label>
                  <input type="time" value={reprForm.time}
                    onChange={(e) => setReprForm({ ...reprForm, time: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nuevo lugar</label>
                <input value={reprForm.location}
                  onChange={(e) => setReprForm({ ...reprForm, location: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-orange-400 focus:outline-none"
                  placeholder="Sala, campus, virtual…"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setReprogramandoId(null)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                  Cancelar
                </button>
                <button type="submit" disabled={guardandoRepr}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-50">
                  <Check size={14} />
                  {guardandoRepr ? 'Guardando...' : 'Confirmar reprogramación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal Asistencia ──────────────────────────────────────────────── */}
      {asistenciaActId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-800 flex items-center gap-2">
                <UserCheck size={18} className="text-green-600" /> Asistencia
              </h2>
              <button onClick={() => setAsistenciaActId(null)}><X size={18} className="text-gray-400" /></button>
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1 truncate">{actividadActual?.title}</p>
            <p className="text-xs text-gray-400 mb-4">
              {actividadActual?.date} {actividadActual?.time} · {actividadActual?.location ?? 'Sin lugar'}
            </p>

            {/* Registrar asistencia */}
            {actividadActual?.activo && (
              <div className="flex gap-2 mb-4">
                <input
                  value={nuevoCodigo}
                  onChange={(e) => setNuevoCodigo(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleRegistrarAsistencia(); }}}
                  placeholder="Código del estudiante"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
                <button onClick={handleRegistrarAsistencia} disabled={registrando || !nuevoCodigo.trim()}
                  className="px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50">
                  {registrando ? '...' : 'Registrar'}
                </button>
              </div>
            )}

            {/* Lista de asistentes */}
            <div className="border border-gray-100 rounded-xl overflow-hidden mb-4 max-h-56 overflow-y-auto">
              {loadingAsistentes ? (
                <div className="py-8 text-center text-gray-400 text-sm">Cargando...</div>
              ) : asistentes.length === 0 ? (
                <div className="py-8 text-center text-gray-400 text-sm">Sin asistentes registrados aún.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Código</th>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500">Nombre</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {asistentes.map((a) => (
                      <tr key={a.codigoEstudiante} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5 font-mono text-xs text-gray-500">{a.codigoEstudiante}</td>
                        <td className="px-4 py-2.5 text-gray-700">{a.nombre} {a.apellido}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{asistentes.length} asistente{asistentes.length !== 1 ? 's' : ''}</span>
              <button onClick={descargarAsistenciaPDF}
                className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                <Download size={13} /> Descargar PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Formulario crear / editar ─────────────────────────────────────── */}
      {modoForm !== 'ninguno' && (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-800">
              {modoForm === 'crear' ? 'Nueva actividad' : 'Editar actividad'}
            </h2>
            <button onClick={cerrarForm}><X size={18} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleGuardar} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nombre */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Nombre de la actividad *</label>
              <input required value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
                placeholder="Ej. Taller de orientación académica" />
            </div>
            {/* Descripción */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
              <textarea rows={2} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none resize-none"
                placeholder="Detalles de la actividad" />
            </div>
            {/* Fecha */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha *</label>
              <input type="date" required value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none" />
            </div>
            {/* Hora */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Hora</label>
              <input type="time" value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none" />
            </div>
            {/* Lugar */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Lugar</label>
              <input value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
                placeholder="Sala, campus, virtual…" />
            </div>
            {/* Tipo actividad */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de actividad</label>
              <select value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as TipoActividad })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none">
                {TIPO_ACT_CFG.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            {/* Tipo riesgo */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tipo de riesgo</label>
              <select value={form.tipoRiesgo}
                onChange={(e) => setForm({ ...form, tipoRiesgo: e.target.value as TipoRiesgo | '' })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none">
                <option value="">Sin clasificar</option>
                {TIPO_RIESGO_CFG.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            {/* Nivel riesgo */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nivel de riesgo objetivo</label>
              <select value={form.nivelRiesgo}
                onChange={(e) => setForm({ ...form, nivelRiesgo: e.target.value as NivelRiesgo | '' })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
                disabled={!form.tipoRiesgo}>
                <option value="">Todos</option>
                {NIVEL_RIESGO_CFG.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
              </select>
              {form.tipoRiesgo === 'GLOBAL' && (
                <p className="text-[11px] text-purple-600 mt-1">Riesgo Global: se notificará a todos los estudiantes con algún nivel de riesgo.</p>
              )}
            </div>
            {/* Botones */}
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={cerrarForm}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-xl transition-colors">
                Cancelar
              </button>
              <button type="submit" disabled={guardando}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white rounded-xl disabled:opacity-50 transition-colors"
                style={{ backgroundColor: '#C0392B' }}>
                <Check size={14} />
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(['activas', 'historial'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'activas' ? `Activas (${activas.length})` : `Historial (${historial.length})`}
          </button>
        ))}
      </div>

      {/* ── Lista ─────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-400 text-sm gap-2">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-red-500 animate-spin" />
          Cargando actividades...
        </div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-gray-400 gap-2">
          <Calendar size={36} className="opacity-20" />
          <p className="text-sm">
            {tab === 'activas' ? 'No hay actividades activas.' : 'Sin historial de actividades.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map((a) => (
            <div key={a.id}
              className={`bg-white border rounded-2xl p-5 shadow-sm transition-all ${
                a.activo ? 'border-gray-100 hover:shadow-md' : 'border-gray-100 opacity-75'
              }`}>
              <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
                {/* Info principal */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!a.activo && (
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-xs font-semibold">Inactiva</span>
                    )}
                    <h3 className="text-sm font-bold text-gray-800">{a.title}</h3>
                  </div>
                  {a.description && (
                    <p className="text-xs text-gray-500 leading-relaxed">{a.description}</p>
                  )}
                  {/* Meta: fecha, hora, lugar */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Calendar size={11} />{a.date}</span>
                    {a.time && <span className="flex items-center gap-1"><Clock size={11} />{a.time}</span>}
                    {a.location && <span className="flex items-center gap-1"><MapPin size={11} />{a.location}</span>}
                    <span className="flex items-center gap-1"><Users size={11} />{a.cantidadAsistentes ?? 0} asistentes</span>
                  </div>
                  {/* Badges tipo/nivel riesgo */}
                  <div className="flex flex-wrap gap-1.5">
                    {tipoRiesgoBadge(a.tipoRiesgo)}
                    {nivelBadge(a.nivelRiesgo)}
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      {TIPO_ACT_CFG.find((t) => t.value === a.type)?.label ?? a.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400">Creado por {a.creatorName} ({a.creatorRole})</p>
                </div>

                {/* Acciones */}
                <div className="flex flex-row sm:flex-col gap-1.5 shrink-0">
                  {/* Asistencia */}
                  <button onClick={() => abrirAsistencia(a.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-xl transition-colors">
                    <UserCheck size={12} /> Asistencia
                  </button>

                  {/* Reprogramar (solo activas no pasadas) */}
                  {a.activo && !esActividadPasada(a) && (
                    <button onClick={() => abrirReprogramar(a)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors">
                      <Clock size={12} /> Reprogramar
                    </button>
                  )}

                  {/* Editar */}
                  <button onClick={() => abrirEditar(a)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
                    <Pencil size={12} /> Editar
                  </button>

                  {/* Activar / Desactivar */}
                  <button onClick={() => handleToggleActivo(a)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-colors ${
                      a.activo
                        ? 'text-yellow-700 bg-yellow-50 hover:bg-yellow-100'
                        : 'text-green-700 bg-green-50 hover:bg-green-100'
                    }`}>
                    {a.activo ? <><PowerOff size={12} /> Desactivar</> : <><Power size={12} /> Activar</>}
                  </button>

                  {/* Eliminar (solo activas) */}
                  {a.activo && (
                    eliminandoId === a.id ? (
                      <div className="flex gap-1">
                        <button onClick={() => handleEliminar(a.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl">
                          Confirmar
                        </button>
                        <button onClick={() => setEliminandoId(null)}
                          className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-xl">
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => setEliminandoId(a.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
                        <Trash2 size={12} /> Eliminar
                      </button>
                    )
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

import {
  actividadService,
  type Actividad,
  type TipoActividad,
  type CrearActividadPayload,
} from '../services/actividadService';
import { useAuthStore } from '../../../store/authStore';

const TIPOS: TipoActividad[] = ['MEETING', 'EVENT', 'TRAINING', 'OTHER'];
const TIPO_LABELS: Record<TipoActividad, string> = {
  MEETING: 'Reunión',
  EVENT: 'Evento',
  TRAINING: 'Capacitación',
  OTHER: 'Otro',
};

const TIPO_COLORS: Record<TipoActividad, string> = {
  MEETING: 'bg-blue-100 text-blue-700',
  EVENT: 'bg-purple-100 text-purple-700',
  TRAINING: 'bg-green-100 text-green-700',
  OTHER: 'bg-gray-100 text-gray-600',
};

interface FormState {
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: TipoActividad;
}

const FORM_EMPTY: FormState = {
  title: '',
  description: '',
  date: '',
  time: '',
  location: '',
  type: 'MEETING',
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
      data.sort((a, b) => (a.date < b.date ? 1 : -1));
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
      title:       a.title ?? '',
      description: a.description ?? '',
      date:        a.date ?? '',
      time:        a.time ?? '',
      location:    a.location ?? '',
      type:        a.type,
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
          creatorCode: user?.username ?? '',
          creatorName: user?.nombre ?? user?.username ?? '',
          creatorRole: user?.rol ?? '',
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
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Nombre de la actividad"
              />
            </div>
            {/* Descripción */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            {/* Hora */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Hora</label>
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            {/* Lugar */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Lugar</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Sala, campus, virtual…"
              />
            </div>
            {/* Tipo */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Tipo</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as TipoActividad })}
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
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${TIPO_COLORS[a.type]}`}>
                      {TIPO_LABELS[a.type]}
                    </span>
                    <h3 className="text-sm font-semibold text-gray-800 truncate">{a.title}</h3>
                  </div>
                  {a.description && (
                    <p className="text-xs text-gray-500 mb-1">{a.description}</p>
                  )}
                  <p className="text-xs text-gray-400">
                    📅 {a.date}{a.time ? ` · 🕐 ${a.time}` : ''}{a.location ? ` · 📍 ${a.location}` : ''}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Creado por {a.creatorName} ({a.creatorRole})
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
