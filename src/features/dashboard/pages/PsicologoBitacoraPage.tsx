import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { followupApi } from '../../../lib/axios';

interface BitacoraEntry {
  id?: string;
  text?: string;
  texto?: string;
  role?: string;
  rol?: string;
  fechaRegistro?: string;
  fecha?: string;
}

const ROL_LABEL: Record<string, string> = {
  tutor: 'Docente',
  psicologo: 'Psicólogo',
  coordinador: 'Coordinador / Admin',
};

function normalizeEntry(raw: BitacoraEntry) {
  return {
    text: raw.text ?? raw.texto ?? '',
    role: raw.role ?? raw.rol ?? '',
    date: raw.fechaRegistro ?? raw.fecha ?? '',
  };
}

export default function PsicologoBitacoraPage() {
  const { codigoEstudiante } = useParams<{ codigoEstudiante: string }>();
  const navigate = useNavigate();
  const [entries, setEntries] = useState<ReturnType<typeof normalizeEntry>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!codigoEstudiante) return;
    void Promise.resolve()
      .then(() => {
        setLoading(true);
        return followupApi.get<BitacoraEntry[]>(`/binnacle/${codigoEstudiante}`);
      })
      .then(r => setEntries(r.data.map(normalizeEntry)))
      .catch(() => setError('No se pudo cargar la bitácora.'))
      .finally(() => setLoading(false));
  }, [codigoEstudiante]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
        <ArrowLeft size={16} /> Volver
      </button>

      <div>
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <BookOpen size={22} className="text-teal-600" />
          Bitácora del estudiante
        </h1>
        <p className="text-sm text-gray-500 mt-1">Código: {codigoEstudiante}</p>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-teal-600 animate-spin" />
        </div>
      )}

      {!loading && error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!loading && !error && entries.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-12 text-gray-400">
          <BookOpen size={40} className="opacity-20" />
          <p className="text-sm">Sin registros en la bitácora.</p>
        </div>
      )}

      {!loading && !error && entries.length > 0 && (
        <div className="space-y-3">
          {entries.map((e, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700">
                  {ROL_LABEL[e.role] ?? e.role}
                </span>
                {e.date && (
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={11} />
                    {new Date(e.date).toLocaleDateString('es-CO', { dateStyle: 'medium' })}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-700">{e.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
