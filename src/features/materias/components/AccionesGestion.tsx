import { ChevronRight, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  mode: 'detalle' | 'postular';
  materiaId: string;
  estudianteId: string;
}

export const AccionesGestion = ({ mode, materiaId, estudianteId }: Props) => {
  const navigate = useNavigate();
  const baseUrl  = `/materias/${materiaId}/estudiante/${estudianteId}`;

  return (
    <aside className="w-72 shrink-0">
      <div className="bg-red-50 rounded-2xl border border-red-100 p-5 sticky top-6">
        <h3 className="text-sm font-semibold text-gray-800 mb-4">Acciones de Gestión</h3>

        {mode === 'detalle' ? (
          <>
            <button
              onClick={() => navigate(`${baseUrl}/postular`)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-semibold transition-colors mb-4"
              style={{ backgroundColor: '#C0392B' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#a93226')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#C0392B')}
            >
              <UserPlus size={16} />
              Postular Estudiante
            </button>
            <ActionLink label="Riesgos"          onClick={() => {}} />
            <ActionLink label="Perfil Académico" onClick={() => {}} />
          </>
        ) : (
          <>
            <ActionLink label="Datos del Estudiante" onClick={() => navigate(baseUrl)} />
            <ActionLink label="Riesgos"               onClick={() => {}} />
            <ActionLink label="Perfil Académico"      onClick={() => {}} />
          </>
        )}
      </div>
    </aside>
  );
};

const ActionLink = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center justify-between py-2.5 px-1 border-b border-red-100 last:border-0 text-sm text-gray-700 hover:text-red-600 transition-colors group"
  >
    <span>{label}</span>
    <ChevronRight size={15} className="text-gray-400 group-hover:text-red-500 transition-colors" />
  </button>
);
