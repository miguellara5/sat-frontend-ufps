import type { Step } from 'react-joyride';
import { NAV_POR_ROL } from '../../config/navByRole';

/** Descripciones amigables por ruta, usadas como contenido de cada paso del tour. */
const ROUTE_DESCRIPTIONS: Record<string, string> = {
  '/materias': 'Aquí ves tus materias asignadas y el listado de estudiantes de cada una, con sus alertas de riesgo académico.',
  '/director/inicio': 'Panel principal con el resumen de tu programa académico.',
  '/director/materias': 'Consulta las materias y estudiantes de tu programa.',
  '/director/postulaciones': 'Revisa y gestiona las postulaciones de seguimiento de estudiantes.',
  '/director/reportes': 'Genera reportes institucionales de tu programa.',
  '/reportes': 'Módulo de reportes e indicadores SAT: consulta métricas consolidadas, filtra información y exporta en PDF o Excel.',
  '/dashboard': 'Vista general de los casos y estudiantes en seguimiento psicológico.',
  '/psicologo/citas': 'Agenda y consulta las citas de seguimiento programadas.',
  '/psicologo/casos': 'Consulta los casos de estudiantes que tienes a cargo.',
  '/medico': 'Panel principal con el resumen de tus casos médicos.',
  '/medico/postulados': 'Estudiantes postulados que requieren valoración médica.',
  '/medico/citas': 'Agenda y consulta tus citas médicas de seguimiento.',
  '/medico/casos': 'Consulta los casos médicos que tienes a cargo.',
  '/medico/historia-clinica': 'Registra y consulta historias clínicas de los estudiantes.',
  '/facultades': 'Vista jerárquica institucional: facultades, carreras y estudiantes en riesgo.',
  '/postulados': 'Gestión institucional de estudiantes postulados a seguimiento.',
  '/admin/usuarios': 'Administra los usuarios del sistema y sus roles.',
  '/citas': 'Visualiza las citas de seguimiento con las áreas de apoyo.',
  '/actividades': 'Gestiona las actividades de bienestar universitario.',
  '/estudiante': 'Aquí puedes ver tu estado académico, tus factores de riesgo, tu línea de tiempo y tu bitácora.',
  '/estudiante/datos-personales': 'Consulta tus datos institucionales, actualiza teléfono o dirección y accede a tu expediente consolidado.',
  '/estudiante/perfil-academico': 'Revisa tus materias matriculadas, notas por corte y tu historial de permanencia.',
  '/estudiante/beneficios': 'Consulta los beneficios actuales, anteriores y disponibles de Bienestar Universitario.',
  '/estudiante/actividades': 'Revisa tus actividades de bienestar, reuniones de acompañamiento o solicita una cita.',
  '/estudiante/historia-clinica': 'Consulta tu historia clínica registrada por bienestar universitario.',
  '/estudiante/historia-psicologica': 'Consulta tu historia psicológica registrada por bienestar universitario.',
  '/estudiante/historia-familiar': 'Consulta tu historia familiar registrada por bienestar universitario.',
  '/sugerencias': 'Envía sugerencias o comentarios sobre el sistema.',
};

/** Roles cuyo layout no muestra el ícono de notificaciones en la barra superior. */
const ROLES_SIN_NOTIFICACIONES = new Set(['PSICOLOGO', 'MEDICO']);

/**
 * Construye los pasos del tour de bienvenida para un rol, a partir de las
 * mismas entradas de navegación que se muestran en la barra superior
 * (NAV_POR_ROL), para que el tour nunca quede desincronizado del menú real.
 */
export function buildTourSteps(rolNormalizado: string): Step[] {
  const navItems = NAV_POR_ROL[rolNormalizado] ?? [];
  const hasNotifications = !ROLES_SIN_NOTIFICACIONES.has(rolNormalizado);

  const steps: Step[] = [
    {
      target: 'body',
      placement: 'center',
      title: '¡Bienvenido al Sistema de Alertas Tempranas!',
      content:
        'Te mostraremos rápidamente las secciones principales del sistema. Puedes saltar el tour en cualquier momento y volver a verlo después desde tu perfil.',
    },
    {
      target: '[data-tour="home-logo"]',
      title: 'Inicio',
      content: 'Desde aquí siempre puedes volver a la pantalla principal de tu rol.',
    },
    ...navItems.map(({ to, label }) => ({
      target: `[data-tour="nav-${to}"]`,
      title: label,
      content: ROUTE_DESCRIPTIONS[to] ?? `Accede a la sección de ${label.toLowerCase()}.`,
    })),
  ];

  if (hasNotifications) {
    steps.push({
      target: '[data-tour="notifications"]',
      title: 'Notificaciones',
      content: 'Aquí verás las notificaciones y alertas nuevas relacionadas con tus estudiantes o casos.',
    });
  }

  steps.push({
    target: '[data-tour="profile-menu"]',
    title: 'Tu perfil',
    content:
      'Desde aquí puedes ver tu información, cambiar tu contraseña, cerrar sesión y volver a ver este tutorial cuando quieras.',
  });

  return steps;
}
