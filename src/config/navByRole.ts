export interface NavItem {
  to: string;
  label: string;
}

/**
 * Ítems de navegación de la barra superior por rol.
 * Se comparte entre AppTopNav (menú real) y el tour de onboarding, para que
 * ambos permanezcan siempre sincronizados.
 */
export const NAV_POR_ROL: Record<string, NavItem[]> = {
  DOCENTE: [
    { to: '/materias',    label: 'Materias'    },
    { to: '/reportes',    label: 'Reportes'    },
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
    { to: '/reportes',        label: 'Reportes'    },
    { to: '/sugerencias',     label: 'Sugerencias' },
  ],
  MEDICO: [
    { to: '/medico',                  label: 'Dashboard'        },
    { to: '/medico/postulados',       label: 'Postulados'       },
    { to: '/medico/citas',            label: 'Citas'            },
    { to: '/medico/casos',            label: 'Mis casos'        },
    { to: '/medico/historia-clinica', label: 'Historia clínica' },
    { to: '/reportes',                label: 'Reportes'         },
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
    { to: '/estudiante',                  label: 'Mi estado'   },
    { to: '/estudiante/expediente',       label: 'Expediente'  },
    { to: '/estudiante/datos-personales', label: 'Mis datos'   },
    { to: '/estudiante/perfil-academico', label: 'Académico'   },
    { to: '/estudiante/riesgos',          label: 'Riesgos'     },
    { to: '/estudiante/beneficios',       label: 'Beneficios'  },
    { to: '/estudiante/actividades',      label: 'Seguimiento' },
  ],
};
