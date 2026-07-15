import { GraduationCap, Users, ChevronRight } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import type { Rol } from '../types';

interface RolOption {
  id: Rol;
  label: string;
  description: string;
  roles?: string;
  Icon: React.ElementType;
}

const roles: RolOption[] = [
  {
    id: 'estudiante',
    label: 'Estudiante',
    description: 'Accede con tu código y documento',
    Icon: GraduationCap,
  },
  {
    id: 'personal',
    label: 'Docente / Administrativo',
    description: 'Accede con tu correo institucional',
    roles: 'Docente, Jefe de Plan, Psicólogo, Médico y Vicerrector',
    Icon: Users,
  },
];

interface RoleSelectorStepProps {
  onSelect: (rol: Rol) => void;
}

export const RoleSelectorStep = ({ onSelect }: RoleSelectorStepProps) => (
  <Card className="w-full max-w-md px-8 py-8">
    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6 text-center">
      ¿Cómo desea ingresar?
    </p>
    <div className="space-y-3">
      {roles.map(({ id, label, description, roles: rolesIncluidos, Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className="w-full flex items-center gap-4 px-4 py-4 rounded-xl border border-gray-200 hover:border-red-300 hover:bg-red-50 transition-all group text-left"
        >
          <div
            className="flex items-center justify-center w-11 h-11 rounded-full shrink-0 transition-colors"
            style={{ backgroundColor: '#FDF0EF' }}
          >
            <Icon
              size={22}
              className="text-gray-500 group-hover:text-red-600 transition-colors"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 group-hover:text-red-700 transition-colors">
              {label}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{description}</p>
            {rolesIncluidos && (
              <p className="text-[11px] text-gray-300 mt-0.5 truncate" title={rolesIncluidos}>
                {rolesIncluidos}
              </p>
            )}
          </div>
          <ChevronRight
            size={18}
            className="text-gray-300 group-hover:text-red-400 shrink-0 transition-colors"
          />
        </button>
      ))}
    </div>
  </Card>
);

export default RoleSelectorStep;
