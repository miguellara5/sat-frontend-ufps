import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, AlertCircle } from 'lucide-react';
import { perfilEstudianteService } from '../services/perfilEstudianteService';

export interface StudentCodeLookupBarProps {
  /** Genera la ruta destino del perfil para el código encontrado. */
  buildProfilePath: (codigo: string) => string;
  /** Ruta de retorno para el enlace "Volver al listado". */
  fromPath: string;
  /** Texto auxiliar opcional bajo el título. */
  description?: string;
}

export const StudentCodeLookupBar = ({
  buildProfilePath,
  fromPath,
  description = 'Consulta el perfil de cualquier estudiante registrado en el SIA ingresando su código.',
}: StudentCodeLookupBarProps) => {
  const navigate = useNavigate();
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = codigo.trim();
    if (!trimmed) {
      setErrorMsg('Ingresa un código de estudiante para consultar.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const student = await perfilEstudianteService.lookupStudentByCode(trimmed);
      const resolvedCode = (student.codigo || trimmed).trim();
      const nombres =
        [student.primerNombre, student.segundoNombre].filter(Boolean).join(' ').trim() ||
        student.nombre?.trim() ||
        undefined;
      const apellidos =
        [student.primerApellido, student.segundoApellido].filter(Boolean).join(' ').trim() ||
        student.apellido?.trim() ||
        undefined;

      navigate(buildProfilePath(resolvedCode), {
        state: {
          codigo: resolvedCode,
          nombres,
          apellidos,
          codPrograma: student.codPrograma ?? undefined,
          from: fromPath,
        },
      });
    } catch (err: unknown) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      if (status === 404) {
        setErrorMsg('Estudiante no encontrado.');
      } else if (status === 403) {
        setErrorMsg('No tienes permiso para consultar este estudiante fuera de tu alcance.');
      } else {
        setErrorMsg('No se pudo consultar el estudiante en este momento. Intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 space-y-2.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label
            htmlFor="student-code-lookup-input"
            className="text-sm font-semibold text-gray-800 block"
          >
            Consultar por código
          </label>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-red-300 transition-colors bg-white">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            id="student-code-lookup-input"
            type="text"
            value={codigo}
            onChange={(e) => {
              setCodigo(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Ingresa el código del estudiante"
            className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400 bg-transparent font-mono"
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !codigo.trim()}
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-50 shrink-0"
          style={{ backgroundColor: '#C0392B' }}
        >
          {loading ? 'Consultando...' : 'Consultar'}
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          <AlertCircle size={14} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
};
