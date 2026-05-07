import { useNavigate } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import type { Materia } from '../types';

interface MateriaCardProps {
  materia: Materia;
}

export const MateriaCard = ({ materia }: MateriaCardProps) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between min-h-[200px] hover:shadow-md transition-shadow">
      <div>
        <p
          className="text-xs font-bold uppercase tracking-widest mb-2"
          style={{ color: '#C0392B' }}
        >
          {materia.programa}
        </p>
        <h3 className="text-lg font-bold text-gray-900 leading-snug">
          {materia.nombre} - {materia.grupo}
        </h3>
      </div>

      <div className="flex items-end justify-between mt-6">
        <div className="space-y-0.5">
          <p className="text-xs text-gray-400">Código: {materia.codigo}</p>
          <div className="flex items-center gap-1.5">
            <Users size={13} className="text-gray-400" />
            <p className="text-sm font-semibold text-gray-700">
              {materia.totalEstudiantes} Estudiantes
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate(`/materias/${materia.id}`, { state: { materia } })}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-opacity hover:opacity-85 shrink-0"
          style={{ backgroundColor: '#C0392B' }}
          aria-label={`Ver detalle de ${materia.nombre}`}
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default MateriaCard;
