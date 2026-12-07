import { Link, useLocation } from 'react-router-dom';
import {
  UserCircle,
  FolderOpen,
  BookOpen,
  History,
  CalendarDays,
  Users,
  CalendarPlus,
  Stethoscope,
  Brain,
  HeartHandshake,
} from 'lucide-react';

interface StudentSubNavItem {
  to: string;
  label: string;
  icon: typeof BookOpen;
}

const SUB_NAV_GROUPS: Array<{ paths: string[]; items: StudentSubNavItem[] }> = [
  {
    paths: ['/estudiante/datos-personales', '/estudiante/expediente'],
    items: [
      { to: '/estudiante/datos-personales', label: 'Mis datos', icon: UserCircle },
      { to: '/estudiante/expediente', label: 'Expediente consolidado', icon: FolderOpen },
    ],
  },
  {
    paths: ['/estudiante/perfil-academico', '/estudiante/permanencia'],
    items: [
      { to: '/estudiante/perfil-academico', label: 'Materias', icon: BookOpen },
      { to: '/estudiante/permanencia', label: 'Permanencia', icon: History },
    ],
  },
  {
    paths: [
      '/estudiante/actividades',
      '/estudiante/reuniones',
      '/estudiante/solicitar-cita',
      '/estudiante/historia-clinica',
      '/estudiante/historia-psicologica',
      '/estudiante/historia-familiar',
    ],
    items: [
      { to: '/estudiante/actividades', label: 'Actividades', icon: CalendarDays },
      { to: '/estudiante/reuniones', label: 'Reuniones', icon: Users },
      { to: '/estudiante/solicitar-cita', label: 'Solicitar cita', icon: CalendarPlus },
      { to: '/estudiante/historia-clinica', label: 'Historia médica', icon: Stethoscope },
      { to: '/estudiante/historia-psicologica', label: 'Historia psicológica', icon: Brain },
      { to: '/estudiante/historia-familiar', label: 'Historia familiar', icon: HeartHandshake },
    ],
  },
];

export const EstudianteNavBar = () => {
  const { pathname } = useLocation();

  const activeGroup = SUB_NAV_GROUPS.find((group) =>
    group.paths.some((p) => pathname === p || pathname.startsWith(p + '/')),
  );

  if (!activeGroup) {
    return null;
  }

  return (
    <nav
      aria-label="Subsecciones del portal estudiantil"
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {activeGroup.items.map(({ to, label, icon: Icon }) => {
          const isActive = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 border border-transparent'
              }`}
              style={isActive ? { color: '#C0392B' } : undefined}
            >
              <Icon size={14} className="shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default EstudianteNavBar;
