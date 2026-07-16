import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Brain, Plus, X, ChevronDown, ChevronUp, Pencil,
  Calendar, AlertCircle, CheckCircle,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { useAuthStore } from '../../../store/authStore';
import {
  historiaPsicologicaService,
  MOTIVO_LABELS,
  MOTIVOS,
  type HistoriaPsicologica,
  type MotivoConsulta,
} from '../services/historiaPsicologicaService';
import { Spinner } from '../../../components/ui/Spinner';

// ── Campo reutilizable (definido fuera del formulario para evitar pérdida de foco) ──

interface FieldProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  required?: boolean;
}

function Field({ label, value, onChange, rows = 3, required = false }: FieldProps) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-700 block mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <textarea
        value={value}
        onChange={onChange}
        rows={rows}
        required={required}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none resize-y"
      />
    </div>
  );
}

// ── Formulario nueva historia ─────────────────────────────────────────────────

const FORM_EMPTY = {
  motivoConsulta:           'EMOCIONAL' as MotivoConsulta,
  motivoPersonalizado:      '',
  fecha:                    new Date().toISOString().slice(0, 10),
  problematicaActual:       '',
  diagnostico:              '',
  abordajePsicoterapeutico: '',
  pronostico:               '',
  planTrabajo:              '',
  observaciones:            '',
};

interface NuevaHistoriaFormProps {
  studentCode: string;
  psicologoCode: string;
  onGuardada: () => void;
  onCancelar: () => void;
}

function NuevaHistoriaForm({ studentCode, psicologoCode, onGuardada, onCancelar }: NuevaHistoriaFormProps) {
  const [form, setForm]     = useState(FORM_EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const set = (k: keyof typeof FORM_EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!form.problematicaActual.trim() || !form.diagnostico.trim()) {
      setError('Problemática actual y diagnóstico son requeridos.'); return;
    }
    setSaving(true);
    setError('');
    try {
      await historiaPsicologicaService.crear({
        studentCode,
        psicologoCode,
        ...form,
        motivoPersonalizado: form.motivoConsulta === 'OTRA' ? form.motivoPersonalizado : undefined,
      });
      onGuardada();
    } catch {
      setError('No se pudo guardar la historia. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-sm">
      <h3 className="font-bold text-gray-800 flex items-center gap-2">
        <Brain size={18} className="text-purple-600" />
        Nueva historia psicológica
      </h3>

      {/* Motivo de consulta */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-gray-700 block mb-1">Motivo de consulta <span className="text-red-500">*</span></label>
          <select
            value={form.motivoConsulta}
            onChange={(e) => setForm((f) => ({ ...f, motivoConsulta: e.target.value as MotivoConsulta }))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none bg-white"
            required
          >
            {MOTIVOS.map((m) => (
              <option key={m} value={m}>{MOTIVO_LABELS[m]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-gray-700 block mb-1">Fecha <span className="text-red-500">*</span></label>
          <input
            type="date"
            value={form.fecha}
            onChange={set('fecha')}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
          />
        </div>
      </div>

      {form.motivoConsulta === 'OTRA' && (
        <div>
          <label className="text-xs font-medium text-gray-700 block mb-1">Especifique el motivo <span className="text-red-500">*</span></label>
          <input
            value={form.motivoPersonalizado}
            onChange={set('motivoPersonalizado')}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
            placeholder="Describe el motivo de consulta..."
          />
        </div>
      )}

      <Field label="Problemática actual" value={form.problematicaActual} onChange={set('problematicaActual')} rows={3} required />
      <Field label="Diagnóstico"         value={form.diagnostico}         onChange={set('diagnostico')}         rows={3} required />
      <Field label="Abordaje psicoterapéutico" value={form.abordajePsicoterapeutico} onChange={set('abordajePsicoterapeutico')} rows={3} required />
      <Field label="Pronóstico"          value={form.pronostico}          onChange={set('pronostico')}          rows={2} required />

      <div>
        <label className="text-xs font-medium text-gray-700 block mb-1">
          Plan de trabajo <span className="text-xs text-gray-400">(conflictos importantes a tratar)</span>
        </label>
        <textarea
          value={form.planTrabajo}
          onChange={set('planTrabajo')}
          rows={4}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none resize-y"
          placeholder="Lista los conflictos y objetivos terapéuticos del plan de trabajo..."
        />
      </div>

      <Field label="Observaciones" value={form.observaciones} onChange={set('observaciones')} rows={3} />

      {error && <p className="text-xs text-red-600 flex items-center gap-1"><AlertCircle size={12}/>{error}</p>}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCancelar}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
        >Cancelar</button>
        <button type="submit" disabled={saving}
          className="px-5 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-medium"
        >{saving ? 'Guardando...' : 'Guardar historia'}</button>
      </div>
    </form>
  );
}

// ── Card de historia existente ────────────────────────────────────────────────

interface HistoriaCardProps {
  historia: HistoriaPsicologica;
  onObservacionesGuardadas: () => void;
  soloLectura?: boolean;
}

function HistoriaCard({ historia, onObservacionesGuardadas, soloLectura = false }: HistoriaCardProps) {
  const [expandida, setExpandida]     = useState(false);
  const [editObs, setEditObs]         = useState(false);
  const [obs, setObs]                 = useState(historia.observaciones ?? '');
  const [savingObs, setSavingObs]     = useState(false);
  const [obsError, setObsError]       = useState('');

  const guardarObs = async () => {
    setSavingObs(true);
    setObsError('');
    try {
      await historiaPsicologicaService.actualizarObservaciones(historia.id, obs);
      setEditObs(false);
      onObservacionesGuardadas();
    } catch {
      setObsError('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setSavingObs(false);
    }
  };

  const motivo = historia.motivoConsulta === 'OTRA' && historia.motivoPersonalizado
    ? historia.motivoPersonalizado
    : MOTIVO_LABELS[historia.motivoConsulta];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Cabecera */}
      <button
        type="button"
        onClick={() => setExpandida((v) => !v)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
            <Calendar size={18} className="text-purple-600" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-sm">
              {new Date(historia.fecha).toLocaleDateString('es-CO', { dateStyle: 'full' })}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Motivo: <span className="text-purple-700 font-medium">{motivo}</span>
            </p>
          </div>
        </div>
        {expandida ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
      </button>

      {/* Detalle */}
      {expandida && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-100">
          {[
            ['Problemática actual',        historia.problematicaActual],
            ['Diagnóstico',                historia.diagnostico],
            ['Abordaje psicoterapéutico',  historia.abordajePsicoterapeutico],
            ['Pronóstico',                 historia.pronostico],
            ['Plan de trabajo',            historia.planTrabajo],
          ].map(([label, value]) => value && (
            <div key={label}>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{value}</p>
            </div>
          ))}

          {/* Observaciones - editables */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Observaciones</p>
              {!editObs && !soloLectura && (
                <button
                  onClick={() => { setEditObs(true); setObs(historia.observaciones ?? ''); }}
                  className="flex items-center gap-1 text-xs text-purple-600 hover:text-purple-800"
                >
                  <Pencil size={12} />Editar
                </button>
              )}
            </div>
            {editObs ? (
              <div className="space-y-2">
                <textarea
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  rows={3}
                  className="w-full border border-purple-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
                {obsError && <p className="text-xs text-red-600">{obsError}</p>}
                <div className="flex gap-2">
                  <button onClick={() => setEditObs(false)}
                    className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg"
                  >Cancelar</button>
                  <button onClick={guardarObs} disabled={savingObs}
                    className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-1"
                  >
                    {savingObs ? 'Guardando...' : <><CheckCircle size={12}/>Guardar</>}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {historia.observaciones ?? <span className="italic text-gray-400">Sin observaciones registradas.</span>}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────

export default function PsicologoHistoriaPsicologicaPage() {
  const { codigoEstudiante: codigoParam } = useParams<{ codigoEstudiante?: string }>();
  const navigate  = useNavigate();
  const user      = useAuthStore((state) => state.user);
  const esEstudiante = user?.rol === 'ESTUDIANTE';
  const codigoInicial = esEstudiante ? (user?.username ?? '') : (codigoParam ?? '');

  const [busqueda,  setBusqueda]  = useState(codigoInicial);
  const [codigo,    setCodigo]    = useState(codigoInicial);
  const [historias, setHistorias] = useState<HistoriaPsicologica[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);

  const cargar = useCallback(async (code: string) => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await historiaPsicologicaService.listarPorEstudiante(code.trim());
      setHistorias(data);
    } catch {
      setError('No se encontraron historias o el estudiante no existe.');
      setHistorias([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (esEstudiante && codigoInicial) {
      void cargar(codigoInicial);
    } else if (codigoParam) {
      setCodigo(codigoParam);
      void cargar(codigoParam);
    }
  }, [codigoParam, codigoInicial, esEstudiante, cargar]);

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!busqueda.trim()) return;
    setCodigo(busqueda.trim());
    void cargar(busqueda.trim());
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <RolePageHeader
        title="Historia Psicológica"
        subtitle={esEstudiante ? 'Tu historial psicológico registrado por el psicólogo de bienestar' : 'Consulta y gestiona las historias psicológicas de los estudiantes'}
        backTo={!esEstudiante && codigoParam ? '/psicologo/citas' : undefined}
        backLabel={!esEstudiante && codigoParam ? 'Volver a citas' : undefined}
      />

      {/* Búsqueda — solo para el psicólogo */}
      {!esEstudiante && (
        <form onSubmit={handleBuscar} className="flex gap-2">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Código del estudiante (Ej: 1152465)"
            className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
          />
          <button type="submit"
            className="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors"
          >Buscar</button>
        </form>
      )}

      {/* Resultado */}
      {loading && (
        <div className="flex justify-center py-12">
          <Spinner size={32} colorClass="border-t-purple-600" />
        </div>
      )}

      {!loading && error && codigo && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertCircle size={16} />{error}
        </div>
      )}

      {!loading && !error && codigo && (
        <>
          {/* Encabezado resultado */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Estudiante: <span className="text-purple-700 font-semibold">{codigo}</span>
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {historias.length} {historias.length === 1 ? 'historia registrada' : 'historias registradas'}
              </p>
            </div>
            {!esEstudiante && (
              <button
                onClick={() => setMostrarForm((v) => !v)}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {mostrarForm ? <><X size={15}/>Cancelar</> : <><Plus size={15}/>Nueva historia</>}
              </button>
            )}
          </div>

          {/* Formulario nueva historia */}
          {mostrarForm && (
            <NuevaHistoriaForm
              studentCode={codigo}
              psicologoCode={user?.username ?? ''}
              onGuardada={() => { setMostrarForm(false); void cargar(codigo); }}
              onCancelar={() => setMostrarForm(false)}
            />
          )}

          {/* Lista de historias */}
          {historias.length === 0 && !mostrarForm && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-3">
              <Brain size={40} className="opacity-30" />
              <p className="text-sm">
                {esEstudiante
                  ? 'Aún no tienes historias psicológicas registradas.'
                  : 'No hay historias psicológicas para este estudiante.'}
              </p>
              {!esEstudiante && (
                <button onClick={() => setMostrarForm(true)}
                  className="text-purple-600 hover:underline text-sm font-medium"
                >Crear primera historia</button>
              )}
            </div>
          )}

          <div className="space-y-3">
            {historias.map((h) => (
              <HistoriaCard
                key={h.id}
                historia={h}
                onObservacionesGuardadas={() => void cargar(codigo)}
                soloLectura={esEstudiante}
              />
            ))}
          </div>

          {/* Acceso rapido a otras historias */}
          {codigo && (
            <div className="flex gap-3 pt-2">
              <button onClick={() => navigate(`/psicologo/historia-familiar/${codigo}`)}
                className="flex items-center gap-1.5 text-sm text-orange-600 hover:text-orange-800 font-medium"
              >
                → Ver historia familiar de {codigo}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
