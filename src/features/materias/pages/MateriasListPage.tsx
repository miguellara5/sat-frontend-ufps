import { MateriaCard } from '../components/MateriaCard';
import { EmptyState }  from '../../../components/feedback/EmptyState';
import type { Materia } from '../types';
import mockData from '../mocks/materias.json';

const materias = mockData as Materia[];

export const MateriasListPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
        Mis Materias
      </h1>
      <p className="text-sm text-gray-500 mt-1">
        Materias que se encuentran activas durante el semestre actual.
      </p>
    </div>

    {materias.length === 0 ? (
      <EmptyState message="No tienes materias asignadas para este semestre." />
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {materias.map((m) => (
          <MateriaCard key={m.id} materia={m} />
        ))}
      </div>
    )}
  </div>
);

export default MateriasListPage;
