import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Home, Pencil, Save, Plus, AlertCircle, Brain, X,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { useAuthStore } from '../../../store/authStore';
import {
  historiaFamiliarService,
  type HistoriaFamiliar,
  type CrearHistoriaFamiliarPayload,
} from '../services/historiaFamiliarService';
import { Spinner } from '../../../components/ui/Spinner';

// ── Formulario (crear / editar) ───────────────────────────────────────────────

const FORM_EMPTY: Omit<CrearHistoriaFamiliarPayload, 'studentCode' | 'psicologoCode'> = {
  composicionFamiliar:   '',
  relacionesFamiliares:  '',
  antecedentesRelevantes: '',
  observaciones:          '',
};

type FormData = typeof FORM_EMPTY;

interface HistoriaFormProps {
  inicial?: FormData;
  studentCode: string;
  psicologoCode: string;
  modo: 'crear' | 'editar';
  historiaId?: string;
  onGuardada: () => void;
  onCancelar: () => void;
}

function HistoriaFamiliarForm({
  inicial = FORM_EMPTY,
  studentCode,
  psicologoCode,
  modo,
  historiaId,
  onGuardada,
  onCancelar,
}: HistoriaFormProps) {
  const [form, setForm]     = useState<FormData>(inicial);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const set = (k: keyof FormData) =>
    (e: React.ChangeEvent<HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!form.composicionFamiliar.trim()) {
      setError('La composición familiar es requerida.'); return;
    }
    setSaving(true);
    setError('');
    try {
      if (modo === 'crear') {
        await historiaFamiliarService.crear({ studentCode, psicologoCode, ...form });
      } else if (historiaId) {
        await historiaFamiliarService.actualizar(historiaId, form);
      }
      onGuardada();
    } catch {
      setError('No se pudo guardar. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const textArea = (label: string, key: keyof FormData, rows = 3, hint?: string) => (
    <div>
      <label className="text-xs font-medium text-gray-700 block mb-1">
        {label}
        {hint && <span className="text-gray-400 ml-1 font-normal">({hint})</span>}
      </label>
      <textarea
        value={form[key] as string}
        onChange={set(key)}
        rows={rows}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none resize-y"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-sm"
    >
      <h3 className="font-bold text-gray-800 flex items-center gap-2">
        <Home size={18} className="text-orange-500" />
        {modo === 'crear' ? 'Nueva historia familiar' : 'Editar historia familiar'}
      </h3>

      {textArea(
        'Composición familiar',
        'composicionFamiliar',
        3,
        'quiénes integran el núcleo familiar, roles',
      )}
      {textArea(
        'Relaciones familiares',
        'relacionesFamiliares',
        3,
        'calidad de los vínculos, dinámica familiar',
      )}
      {textArea(
        'Antecedentes relevantes',
        'antecedentesRelevantes',
        4,
        'enfermedades, situaciones de riesgo, duelos, etc.',
      )}
      {textArea(
        'Observaciones',
        'observaciones',
        3,
        'información adicional de apoyo al diagnóstico',
      )}

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle size={12} />{error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCancelar}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
        >Cancelar</button>
        <button type="submit" disabled={saving}
          className="px-5 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 font-medium flex items-center gap-2"
        >
          <Save size={14} />
          {saving ? 'Guardando...' : modo === 'crear' ? 'Crear historia' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}

// ── Vista de historia existente ───────────────────────────────────────────────

interface HistoriaViewProps {
  historia: HistoriaFamiliar;
  onEditar: () => void;
  soloLectura?: boolean;
}

function HistoriaFamiliarView({ historia, onEditar, soloLectura = false }: HistoriaViewProps) {
  const campos: [string, string][] = [
    ['Composición familiar',   historia.composicionFamiliar],
    ['Relaciones familiares',  historia.relacionesFamiliares],
    ['Antecedentes relevantes', historia.antecedentesRelevantes],
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Home size={20} className="text-orange-500" />
          <span className="font-bold text-gray-800">Historia familiar</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">
            Actualizada: {new Date(historia.updatedAt).toLocaleDateString('es-CO', { dateStyle: 'medium' })}
          </span>
          {!soloLectura && (
            <button
              onClick={onEditar}
              className="flex items-center gap-1.5 text-sm text-orange-600 hover:text-orange-800 font-medium"
            >
              <Pencil size={14} />Editar
            </button>
          )}
        </div>
      </div>

      {campos.map(([label, value]) => (
        <div key={label}>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{value || <span className="italic text-gray-400">-</span>}</p>
        </div>
      ))}

      {historia.observaciones && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Observaciones</p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{historia.observaciones}</p>
        </div>
      )}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────

export default function PsicologoHistoriaFamiliarPage() {
  const { codigoEstudiante: codigoParam } = useParams<{ codigoEstudiante?: string }>();
  const navigate  = useNavigate();
  const user      = useAuthStore((state) => state.user);
  const esEstudiante = user?.rol === 'ESTUDIANTE';
  const codigoInicial = esEstudiante ? (user?.username ?? '') : (codigoParam ?? '');

  const [busqueda, setBusqueda] = useState(codigoInicial);
  const [codigo,   setCodigo]   = useState(codigoInicial);
  const [historia, setHistoria] = useState<HistoriaFamiliar | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [modoForm, setModoForm] = useState<'crear' | 'editar' | null>(null);

  const cargar = useCallback(async (code: string) => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await historiaFamiliarService.obtenerPorEstudiante(code.trim());
      setHistoria(data);
    } catch {
      setError('Error al cargar la historia familiar.');
      setHistoria(null);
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

  const formInicial = historia ? {
    composicionFamiliar:    historia.composicionFamiliar,
    relacionesFamiliares:   historia.relacionesFamiliares,
    antecedentesRelevantes: historia.antecedentesRelevantes,
    observaciones:          historia.observaciones ?? '',
  } : FORM_EMPTY;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <RolePageHeader
        title="Historia Familiar"
        subtitle={esEstudiante ? 'Tu historia familiar registrada por el psicólogo de bienestar' : 'Registra y gestiona la historia familiar del estudiante'}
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
            className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none"
          />
          <button type="submit"
            className="px-5 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium hover:bg-orange-600 transition-colors"
          >Buscar</button>
        </form>
      )}

      {/* Carga */}
      {loading && (
        <div className="flex justify-center py-12">
          <Spinner size={32} colorClass="border-t-orange-500" />
        </div>
      )}

      {!loading && error && codigo && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertCircle size={16} />{error}
        </div>
      )}

      {/* Resultado */}
      {!loading && !error && codigo && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700">
              Estudiante: <span className="text-orange-600 font-semibold">{codigo}</span>
            </p>
            {!esEstudiante && !modoForm && !historia && (
              <button
                onClick={() => setModoForm('crear')}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                <Plus size={15} />Nueva historia familiar
              </button>
            )}
            {!esEstudiante && !modoForm && historia && (
              <button onClick={() => setModoForm('editar')}
                className="flex items-center gap-2 text-orange-600 hover:text-orange-800 text-sm font-medium"
              >
                <Pencil size={14} />Editar historia
              </button>
            )}
            {!esEstudiante && modoForm && (
              <button onClick={() => setModoForm(null)}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
              >
                <X size={15} />Cancelar
              </button>
            )}
          </div>

          {/* Formulario — solo psicólogo */}
          {!esEstudiante && modoForm && (
            <HistoriaFamiliarForm
              inicial={formInicial}
              studentCode={codigo}
              psicologoCode={user?.username ?? ''}
              modo={modoForm}
              historiaId={historia?.id}
              onGuardada={() => { setModoForm(null); void cargar(codigo); }}
              onCancelar={() => setModoForm(null)}
            />
          )}

          {/* Vista */}
          {!modoForm && historia && (
            <HistoriaFamiliarView
              historia={historia}
              onEditar={() => setModoForm('editar')}
              soloLectura={esEstudiante}
            />
          )}

          {/* Sin historia */}
          {!modoForm && !historia && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-3">
              <Home size={40} className="opacity-30" />
              <p className="text-sm">
                {esEstudiante
                  ? 'Aún no tienes una historia familiar registrada.'
                  : 'No hay historia familiar registrada para este estudiante.'}
              </p>
              {!esEstudiante && (
                <button onClick={() => setModoForm('crear')}
                  className="text-orange-500 hover:underline text-sm font-medium"
                >Crear historia familiar</button>
              )}
            </div>
          )}

          {/* Acceso rápido */}
          {codigo && (
            <button
              onClick={() => navigate(`/psicologo/historia-psicologica/${codigo}`)}
              className="flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-800 font-medium"
            >
              <Brain size={14} />
              Ver historia psicológica de {codigo}
            </button>
          )}
        </>
      )}
    </div>
  );
}
