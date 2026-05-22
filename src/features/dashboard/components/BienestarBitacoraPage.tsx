import { useState, useEffect } from 'react';
import { BookOpen, Clock } from 'lucide-react';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';

interface BitacoraEntry {
  id?: string;
  text?: string;
  texto?: string;
  role?: string;
  rol?: string;
  fechaRegistro?: string;
  fecha?: string;
  date?: string;
}

const ROL_LABEL: Record<string, string> = {
  docente: 'Docente',
  psicologo: 'Psicólogo',
  coordinador: 'Coordinador / Admin',
};

function normalizeEntry(raw: BitacoraEntry) {
  return {
    text: raw.text ?? raw.texto ?? '',
    role: raw.role ?? raw.rol ?? '',
    date: raw.fechaRegistro ?? raw.fecha ?? raw.date ?? '',
  };
}

interface BienestarBitacoraPageProps {
  codigoEstudiante: string | undefined;
  backTo: string;
  backLabel?: string;
}

export function BienestarBitacoraPage({
  codigoEstudiante,
  backTo,
  backLabel = 'Volver a mis casos',
}: BienestarBitacoraPageProps) {
  const [entries, setEntries] = useState<ReturnType<typeof normalizeEntry>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!codigoEstudiante) return;
    void Promise.resolve()
      .then(() => {
        setLoading(true);
        return followupApi.get<BitacoraEntry[]>(API_ENDPOINTS.followup.binnacleByStudent(codigoEstudiante));
      })
      .then((r) => setEntries(r.data.map(normalizeEntry)))
      .catch(() => setError('No se pudo cargar la bitácora.'))
      .finally(() => setLoading(false));
  }, [codigoEstudiante]);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <RolePageHeader
        title="Bitácora del estudiante"
        subtitle={codigoEstudiante ? `Código ${codigoEstudiante}` : undefined}
        backTo={backTo}
        backLabel={backLabel}
      />

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
        </div>
      )}

      {!loading && error && (
        <p className="text-sm text-red-600 text-center py-8">{error}</p>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No hay entradas en la bitácora.</p>
      )}

      {!loading && !error && entries.length > 0 && (
        <ul className="space-y-3">
          {entries.map((entry, i) => (
            <li
              key={`${entry.date}-${i}`}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4"
            >
              <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                <BookOpen size={14} />
                <span>{ROL_LABEL[entry.role] ?? entry.role}</span>
                {entry.date && (
                  <>
                    <span>·</span>
                    <Clock size={12} />
                    <span>{new Date(entry.date).toLocaleString('es-CO')}</span>
                  </>
                )}
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{entry.text}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default BienestarBitacoraPage;
