import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Stethoscope, Pencil, Save, Plus, AlertCircle,
} from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { useAuthStore } from '../../../store/authStore';
import {
  historiaClinicaService,
  type HistoriaClinica,
  type CrearHistoriaClinicaPayload,
  type ActualizarHistoriaClinicaPayload,
} from '../services/historiaClinicaService';
import { Spinner } from '../../../components/ui/Spinner';

// ── Campos del formulario ─────────────────────────────────────────────────────

const CAMPOS: Array<{
  key: keyof ActualizarHistoriaClinicaPayload;
  label: string;
  hint: string;
  rows: number;
}> = [
  {
    key: 'antecedentesPatologicos',
    label: 'Antecedentes patológicos',
    hint: 'enfermedades crónicas, diagnósticos actuales',
    rows: 3,
  },
  {
    key: 'antecedentesFarmacologicos',
    label: 'Antecedentes farmacológicos',
    hint: 'medicamentos actuales, tratamientos',
    rows: 3,
  },
  {
    key: 'antecedentesQuirurgicos',
    label: 'Antecedentes quirúrgicos',
    hint: 'cirugías previas, procedimientos',
    rows: 3,
  },
  {
    key: 'antecedentesAlergicos',
    label: 'Antecedentes alérgicos',
    hint: 'alergias a medicamentos, alimentos u otros',
    rows: 2,
  },
  {
    key: 'antecedentesTraumaticos',
    label: 'Antecedentes traumáticos',
    hint: 'accidentes, lesiones, fracturas',
    rows: 2,
  },
  {
    key: 'observaciones',
    label: 'Observaciones clínicas',
    hint: 'notas adicionales para el seguimiento médico',
    rows: 3,
  },
];

type FormData = ActualizarHistoriaClinicaPayload;

const FORM_EMPTY: FormData = {
  antecedentesPatologicos: '',
  antecedentesFarmacologicos: '',
  antecedentesQuirurgicos: '',
  antecedentesAlergicos: '',
  antecedentesTraumaticos: '',
  observaciones: '',
};

// ── Formulario (crear / editar) ───────────────────────────────────────────────

interface HistoriaFormProps {
  inicial: FormData;
  studentCode: string;
  medicoCode: string;
  modo: 'crear' | 'editar';
  historiaId?: string;
  onGuardada: () => void;
  onCancelar: () => void;
}

function HistoriaClinicaForm({
  inicial,
  studentCode,
  medicoCode,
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
    if (!form.antecedentesPatologicos.trim() && !form.antecedentesTraumaticos.trim()) {
      setError('Completa al menos los antecedentes patológicos o traumáticos.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (modo === 'crear') {
        const payload: CrearHistoriaClinicaPayload = {
          studentCode,
          medicoCode,
          ...form,
        };
        await historiaClinicaService.crear(payload);
      } else if (historiaId) {
        await historiaClinicaService.actualizar(historiaId, form);
      }
      onGuardada();
    } catch {
      setError('No se pudo guardar la historia clínica. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-sm"
    >
      <h3 className="font-bold text-gray-800 flex items-center gap-2">
        <Stethoscope size={18} className="text-blue-600" />
        {modo === 'crear' ? 'Nueva historia clínica' : 'Editar historia clínica'}
      </h3>

      {CAMPOS.map(({ key, label, hint, rows }) => (
        <div key={key}>
          <label className="text-xs font-medium text-gray-700 block mb-1">
            {label}
            <span className="text-gray-400 ml-1 font-normal">({hint})</span>
          </label>
          <textarea
            value={(form[key] as string) ?? ''}
            onChange={set(key)}
            rows={rows}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
          />
        </div>
      ))}

      {error && (
        <p className="text-xs text-red-600 flex items-center gap-1">
          <AlertCircle size={12} /> {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancelar}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium flex items-center gap-2"
        >
          <Save size={14} />
          {saving
            ? 'Guardando...'
            : modo === 'crear'
              ? 'Crear historia'
              : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}

// ── Vista de historia existente ───────────────────────────────────────────────

interface HistoriaViewProps {
  historia: HistoriaClinica;
  onEditar: () => void;
  soloLectura?: boolean;
}

function HistoriaClinicaView({ historia, onEditar, soloLectura = false }: HistoriaViewProps) {
  const seccionesPrincipales = [
    { label: 'Antecedentes patológicos',    value: historia.antecedentesPatologicos },
    { label: 'Antecedentes farmacológicos', value: historia.antecedentesFarmacologicos },
    { label: 'Antecedentes quirúrgicos',    value: historia.antecedentesQuirurgicos },
    { label: 'Antecedentes alérgicos',      value: historia.antecedentesAlergicos },
    { label: 'Antecedentes traumáticos',    value: historia.antecedentesTraumaticos },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Stethoscope size={20} className="text-blue-600" />
          <span className="font-bold text-gray-800">Historia Clínica</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">
            Actualizada:{' '}
            {new Date(historia.updatedAt).toLocaleDateString('es-CO', {
              dateStyle: 'medium',
            })}
          </span>
          {!soloLectura && (
            <button
              onClick={onEditar}
              className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              <Pencil size={14} /> Editar
            </button>
          )}
        </div>
      </div>

      {seccionesPrincipales.map(({ label, value }) => (
        <div key={label}>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            {label}
          </p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {value || <span className="italic text-gray-400">Sin registrar</span>}
          </p>
        </div>
      ))}

      {historia.observaciones && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Observaciones clínicas
          </p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {historia.observaciones}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────

export default function MedicoHistoriaClinicaPage() {
  const { codigoEstudiante: codigoParam } =
    useParams<{ codigoEstudiante?: string }>();
  const user = useAuthStore((state) => state.user);
  const esEstudiante = user?.rol === 'ESTUDIANTE';
  // Si es estudiante, usa su propio código; si no, usa el param de la URL
  const codigoInicial = esEstudiante ? (user?.username ?? '') : (codigoParam ?? '');

  const [busqueda, setBusqueda] = useState(codigoInicial);
  const [codigo,   setCodigo]   = useState(codigoInicial);
  const [historia, setHistoria] = useState<HistoriaClinica | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [modoForm, setModoForm] = useState<'crear' | 'editar' | null>(null);

  const cargar = useCallback(async (code: string) => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await historiaClinicaService.obtenerPorEstudiante(code.trim());
      setHistoria(data);
    } catch {
      setError('Error al cargar la historia clínica.');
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
    const code = busqueda.trim();
    setCodigo(code);
    setModoForm(null);
    void cargar(code);
  };

  const onGuardada = () => {
    setModoForm(null);
    void cargar(codigo);
  };

  const formInicial: FormData = historia
    ? {
        antecedentesPatologicos:    historia.antecedentesPatologicos,
        antecedentesFarmacologicos: historia.antecedentesFarmacologicos,
        antecedentesQuirurgicos:    historia.antecedentesQuirurgicos,
        antecedentesAlergicos:      historia.antecedentesAlergicos,
        antecedentesTraumaticos:    historia.antecedentesTraumaticos,
        observaciones:              historia.observaciones ?? '',
      }
    : FORM_EMPTY;

  const medicoCode = user?.username ?? '';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <RolePageHeader
        title="Historia Clínica"
        subtitle={esEstudiante ? 'Tu historia clínica registrada por el médico de bienestar' : 'Registra y consulta los antecedentes médicos del estudiante'}
        backTo={!esEstudiante && codigoParam ? '/medico/casos' : undefined}
        backLabel={!esEstudiante && codigoParam ? 'Volver a casos' : undefined}
      />

      {/* Búsqueda — solo para el médico */}
      {!esEstudiante && (
        <form onSubmit={handleBuscar} className="flex gap-2">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Código del estudiante (Ej: 1152465)"
            className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Buscar
          </button>
        </form>
      )}

      {/* Cargando */}
      {loading && (
        <div className="flex justify-center py-12">
          <Spinner size={32} colorClass="border-t-blue-600" />
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle size={14} /> {error}
        </p>
      )}

      {/* Sin código buscado — solo médico */}
      {!esEstudiante && !codigo && !loading && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-8 text-center">
          <Stethoscope size={36} className="mx-auto text-blue-400 mb-3" />
          <p className="text-sm text-blue-700 font-medium">
            Ingresa el código del estudiante para consultar su historia clínica
          </p>
        </div>
      )}

      {/* Formulario activo — solo médico */}
      {!esEstudiante && !loading && modoForm && codigo && (
        <HistoriaClinicaForm
          inicial={formInicial}
          studentCode={codigo}
          medicoCode={medicoCode}
          modo={modoForm}
          historiaId={historia?.id}
          onGuardada={onGuardada}
          onCancelar={() => setModoForm(null)}
        />
      )}

      {/* Vista de historia existente */}
      {!loading && !modoForm && historia && (
        <HistoriaClinicaView
          historia={historia}
          onEditar={() => setModoForm('editar')}
          soloLectura={esEstudiante}
        />
      )}

      {/* Sin historia registrada */}
      {!loading && !modoForm && codigo && !historia && !error && (
        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-8 text-center space-y-3">
          <Stethoscope size={36} className="mx-auto text-gray-300" />
          <p className="text-sm text-gray-500">
            {esEstudiante
              ? 'Aún no tienes una historia clínica registrada.'
              : <>No hay historia clínica registrada para el código{' '}<strong>{codigo}</strong>.</>}
          </p>
          {!esEstudiante && (
            <button
              onClick={() => setModoForm('crear')}
              className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} /> Crear historia clínica
            </button>
          )}
        </div>
      )}
    </div>
  );
}
