import { useState, useEffect, type ElementType } from 'react';
import { Calendar, Plus, Clock, MapPin, X, Check, Users, Pencil, Stethoscope, Brain, GraduationCap } from 'lucide-react';
import {
  actividadService,
  type Actividad,
  type CrearActividadPayload,
  type ReprogramarActividadPayload,
} from '../../institucional/services/actividadService';
import { useAuthStore } from '../../../store/authStore';

// ── Helpers ───────────────────────────────────────────────────────────────────

const ROL_LABEL: Record<string, string> = {
  JEFE_DE_PLAN: 'Jefe de Plan',
  PSICOLOGO:    'Psicólogo/a',
  MEDICO:       'Médico/a',
  DOCENTE:      'Docente',
  VICERRECTOR:  'Vicerrector/a',
};

function esProxima(a: Actividad): boolean {
  const hoy = new Date().toISOString().slice(0, 10);
  return a.date >= hoy;
}

const PROFESIONAL_ROL_LABEL: Record<string, { label: string; icon: ElementType; color: string; bg: string }> = {
  MEDICO:    { label: 'Médico/a',     icon: Stethoscope, color: 'text-blue-600',   bg: 'bg-blue-50'   },
  PSICOLOGO: { label: 'Psicólogo/a',  icon: Brain,       color: 'text-purple-600', bg: 'bg-purple-50' },
};

interface FormState {
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  profesionalRol: 'MEDICO' | 'PSICOLOGO' | '';
  profesionalCodigo: string;
  profesionalNombre: string;
  estudianteCodigo: string;
  estudianteNombre: string;
}
const FORM_EMPTY: FormState = {
  title: '', date: '', time: '', location: '', description: '',
  profesionalRol: '', profesionalCodigo: '', profesionalNombre: '',
  estudianteCodigo: '', estudianteNombre: '',
};

// ── Componente ────────────────────────────────────────────────────────────────

export default function CitasPage() {
  const user = useAuthStore((s) => s.user);

  const [reuniones, setReuniones]       = useState<Actividad[]>([]);
  const [loading, setLoading]           = useState(true);
  const [tab, setTab]                   = useState<'proximas' | 'pasadas'>('proximas');
  const [error, setError]               = useState<string | null>(null);
  const [success, setSuccess]           = useState<string | null>(null);

  const [modoForm, setModoForm]         = useState<'ninguno' | 'crear'>('ninguno');
  const [form, setForm]                 = useState<FormState>(FORM_EMPTY);
  const [guardando, setGuardando]       = useState(false);

  const [reprId, setReprId]             = useState<string | null>(null);
  const [reprForm, setReprForm]         = useState<ReprogramarActividadPayload>({});
  const [guardandoRepr, setGuardandoRepr] = useState(false);

  const cargar = async () => {
    setLoading(true);
    try {
      const data = await actividadService.listar('MEETING');
      data.sort((a, b) => (a.date < b.date ? 1 : -1));
      setReuniones(data);
    } catch {
      setError('No se pudieron cargar las citas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const proximas = reuniones.filter(esProxima);
  const pasadas  = reuniones.filter((r) => !esProxima(r));
  const lista    = tab === 'proximas' ? proximas : pasadas;

  // Crear reunión
  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true); setError(null);
    try {
      const payload: CrearActividadPayload = {
        title:           form.title,
        description:     form.description || undefined,
        date:            form.date,
        time:            form.time || undefined,
        location:        form.location || undefined,
        type:            'MEETING',
        creatorCode:     user?.username ?? '',
        creatorName:     user?.nombre ?? user?.username ?? '',
        creatorRole:     user?.rol ?? '',
        profesionalCode: form.profesionalCodigo || undefined,
        profesionalRole: (form.profesionalRol as 'MEDICO' | 'PSICOLOGO') || undefined,
        profesionalName: form.profesionalNombre || undefined,
        estudianteCode:  form.estudianteCodigo || undefined,
        estudianteNombre: form.estudianteNombre || undefined,
      };
      await actividadService.crear(payload);
      setModoForm('ninguno'); setForm(FORM_EMPTY);
      setSuccess('Cita creada correctamente.');
      await cargar();
    } catch {
      setError('Error al crear la cita.');
    } finally {
      setGuardando(false);
    }
  };

  // Reprogramar
  const abrirReprogramar = (a: Actividad) => {
    setReprId(a.id);
    setReprForm({ date: a.date, time: a.time ?? '', location: a.location ?? '' });
  };

  const handleReprogramar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reprId) return;
    setGuardandoRepr(true); setError(null);
    try {
      await actividadService.reprogramar(reprId, reprForm);
      setReprId(null);
      setSuccess('Cita reprogramada. Se notificó a los involucrados por correo.');
      await cargar();
    } catch {
      setError('Error al reprogramar la cita.');
    } finally {
      setGuardandoRepr(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-1">

      {/* Encabezado */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50">
            <Calendar className="text-blue-600" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Citas y reuniones</h1>
            <p className="text-sm text-gray-500">Reuniones programadas por todos los roles del sistema</p>
          </div>
        </div>
        <button
          onClick={() => { setModoForm('crear'); setForm(FORM_EMPTY); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} /> Nueva cita
        </button>
      </div>

      {/* Mensajes */}
      {error   && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex justify-between items-center">
          {error}
          <button onClick={() => setError(null)}><X size={14} /></button>
        </div>
      )}
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center gap-2">
          <Check size={14} />{success}
        </div>
      )}

      {/* Modal Reprogramar */}
      {reprId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-gray-800">Reprogramar cita</h2>
              <button onClick={() => setReprId(null)}><X size={18} className="text-gray-400" /></button>
            </div>
            <p className="text-xs text-gray-500 mb-4">Se enviará notificación por correo a los involucrados con los nuevos datos.</p>
            <form onSubmit={handleReprogramar} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nueva fecha</label>
                  <input type="date" value={reprForm.date ?? ''}
                    onChange={(e) => setReprForm({ ...reprForm, date: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nueva hora</label>
                  <input type="time" value={reprForm.time ?? ''}
                    onChange={(e) => setReprForm({ ...reprForm, time: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nuevo lugar</label>
                <input value={reprForm.location ?? ''}
                  onChange={(e) => setReprForm({ ...reprForm, location: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  placeholder="Sala, virtual, campus…" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setReprId(null)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancelar</button>
                <button type="submit" disabled={guardandoRepr}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50">
                  <Check size={14} />{guardandoRepr ? 'Guardando...' : 'Confirmar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Formulario crear */}
      {modoForm === 'crear' && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-gray-800">Nueva cita</h2>
            <button onClick={() => setModoForm('ninguno')}><X size={18} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleCrear} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Asunto / Título *</label>
              <input required value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                placeholder="Ej. Reunión de seguimiento académico" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Descripción / Agenda</label>
              <textarea rows={2} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none resize-none"
                placeholder="Agenda de la reunión…" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha *</label>
              <input type="date" required value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Hora</label>
              <input type="time" value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Lugar</label>
              <input value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                placeholder="Sala de reuniones, virtual, campus…" />
            </div>

            {/* Separador sección profesional + estudiante */}
            <div className="sm:col-span-2 border-t border-gray-200 pt-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Asignación</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Rol del profesional */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Profesional</label>
                  <select
                    value={form.profesionalRol}
                    onChange={(e) => setForm({ ...form, profesionalRol: e.target.value as 'MEDICO' | 'PSICOLOGO' | '' })}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  >
                    <option value="">Sin asignar</option>
                    <option value="MEDICO">Médico/a</option>
                    <option value="PSICOLOGO">Psicólogo/a</option>
                  </select>
                </div>
                {/* Código del profesional */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Código del profesional</label>
                  <input
                    value={form.profesionalCodigo}
                    onChange={(e) => setForm({ ...form, profesionalCodigo: e.target.value })}
                    disabled={!form.profesionalRol}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
                    placeholder="Ej. 1234567"
                  />
                </div>
                {/* Nombre del profesional (opcional) */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nombre del profesional</label>
                  <input
                    value={form.profesionalNombre}
                    onChange={(e) => setForm({ ...form, profesionalNombre: e.target.value })}
                    disabled={!form.profesionalRol}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
                    placeholder="Nombre y apellido"
                  />
                </div>
                {/* Código del estudiante */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Código del estudiante</label>
                  <input
                    value={form.estudianteCodigo}
                    onChange={(e) => setForm({ ...form, estudianteCodigo: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                    placeholder="Ej. 1234567"
                  />
                </div>
                {/* Nombre del estudiante (opcional) */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nombre del estudiante</label>
                  <input
                    value={form.estudianteNombre}
                    onChange={(e) => setForm({ ...form, estudianteNombre: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                    placeholder="Nombre y apellido (opcional)"
                  />
                </div>
              </div>
            </div>

            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModoForm('ninguno')}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-xl">Cancelar</button>
              <button type="submit" disabled={guardando}
                className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50">
                <Check size={14} />{guardando ? 'Guardando...' : 'Crear cita'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(['proximas', 'pasadas'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'proximas' ? `Próximas (${proximas.length})` : `Pasadas (${pasadas.length})`}
          </button>
        ))}
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex items-center justify-center h-40 text-gray-400 text-sm gap-2">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-blue-500 animate-spin" />
          Cargando citas...
        </div>
      ) : lista.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-gray-400 gap-2">
          <Calendar size={36} className="opacity-20" />
          <p className="text-sm">
            {tab === 'proximas' ? 'No hay citas próximas.' : 'No hay citas pasadas registradas.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {lista.map((r) => (
            <div key={r.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <h3 className="text-sm font-bold text-gray-800">{r.title}</h3>
                  {r.description && <p className="text-xs text-gray-500">{r.description}</p>}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Calendar size={11} />{r.date}</span>
                    {r.time     && <span className="flex items-center gap-1"><Clock size={11} />{r.time}</span>}
                    {r.location && <span className="flex items-center gap-1"><MapPin size={11} />{r.location}</span>}
                    <span className="flex items-center gap-1"><Users size={11} />{r.cantidadAsistentes ?? 0}</span>
                  </div>
                  {/* Profesional y estudiante asignados */}
                  {(r.profesionalCode || r.estudianteCode) && (
                    <div className="flex flex-wrap gap-2 mt-1">
                      {r.profesionalRole && (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${PROFESIONAL_ROL_LABEL[r.profesionalRole]?.bg ?? 'bg-gray-100'} ${PROFESIONAL_ROL_LABEL[r.profesionalRole]?.color ?? 'text-gray-600'}`}>
                          {(() => { const cfg = PROFESIONAL_ROL_LABEL[r.profesionalRole]; const Icon = cfg?.icon; return Icon ? <Icon size={11} /> : null; })()}
                          {PROFESIONAL_ROL_LABEL[r.profesionalRole]?.label}: {r.profesionalName ? `${r.profesionalName} (${r.profesionalCode})` : r.profesionalCode}
                        </span>
                      )}
                      {r.estudianteCode && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
                          <GraduationCap size={11} />
                          Estudiante: {r.estudianteNombre ? `${r.estudianteNombre} (${r.estudianteCode})` : r.estudianteCode}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="text-[11px] text-gray-400">
                    Creado por <span className="font-medium">{r.creatorName}</span>
                    {' '}· {ROL_LABEL[r.creatorRole] ?? r.creatorRole}
                  </p>
                </div>
                {/* Solo permite reprogramar citas próximas propias o como vicerrector */}
                {esProxima(r) && (
                  <button onClick={() => abrirReprogramar(r)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors shrink-0">
                    <Pencil size={12} /> Reprogramar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
