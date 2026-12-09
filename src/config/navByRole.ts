export interface NavItem {
  to: string;
  label: string;
  exact?: boolean;
  matchPaths?: string[];
}

/**
 * Ítems de navegación de la barra superior por rol.
 * Se comparte entre AppTopNav (menú real) y el tour de onboarding, para que
 * ambos permanezcan siempre sincronizados.
 */
export const NAV_POR_ROL: Record<string, NavItem[]> = {
  DOCENTE: [
    { to: '/materias',    label: 'Materias'    },
    { to: '/sugerencias', label: 'Sugerencias' },
  ],
  // Jefe de Plan - doc: Inicio · Materias · Postulados · Reportes · Sugerencias
  JEFE_DE_PLAN: [
    { to: '/director/inicio',        label: 'Inicio'      },
    { to: '/director/materias',      label: 'Materias'    },
    { to: '/director/postulaciones', label: 'Postulados'  },
    { to: '/reportes',               label: 'Reportes'    },
    { to: '/sugerencias',            label: 'Sugerencias' },
  ],
  PSICOLOGO: [
    { to: '/dashboard',       label: 'Dashboard'   },
    { to: '/psicologo/citas', label: 'Citas'       },
    { to: '/psicologo/casos', label: 'Mis casos'   },
    { to: '/actividades',     label: 'Actividades' },
    { to: '/sugerencias',     label: 'Sugerencias' },
  ],
  MEDICO: [
    { to: '/medico',                  label: 'Dashboard'        },
    { to: '/medico/postulados',       label: 'Postulados'       },
    { to: '/medico/citas',            label: 'Citas'            },
    { to: '/medico/casos',            label: 'Mis casos'        },
    { to: '/medico/historia-clinica', label: 'Historia clínica' },
    { to: '/actividades',             label: 'Actividades'      },
    { to: '/sugerencias',             label: 'Sugerencias'      },
  ],
  VICERRECTOR: [
    { to: '/facultades',            label: 'Inicio'      },
    { to: '/postulados',            label: 'Postulados'  },
    { to: '/admin/usuarios',        label: 'Usuarios'    },
    { to: '/citas',                 label: 'Citas'       },
    { to: '/actividades',           label: 'Actividades' },
    { to: '/reportes',              label: 'Reportes'    },
    { to: '/sugerencias',           label: 'Sugerencias' },
  ],
  ESTUDIANTE: [
    { to: '/estudiante', label: 'Mi estado', exact: true },
    {
      to: '/estudiante/datos-personales',
      label: 'Mis datos',
      matchPaths: ['/estudiante/datos-personales', '/estudiante/expediente'],
    },
    {
      to: '/estudiante/perfil-academico',
      label: 'Académico',
      matchPaths: ['/estudiante/perfil-academico', '/estudiante/permanencia'],
    },
    { to: '/estudiante/beneficios', label: 'Beneficios' },
    {
      to: '/estudiante/actividades',
      label: 'Bienestar',
      matchPaths: [
        '/estudiante/actividades',
        '/estudiante/reuniones',
        '/estudiante/solicitar-cita',
        '/estudiante/bitacora',
        '/estudiante/historia-clinica',
        '/estudiante/historia-psicologica',
        '/estudiante/historia-familiar',
      ],
    },
  ],
};
