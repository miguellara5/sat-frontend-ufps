import { useEffect, useMemo } from 'react';
import { Joyride, STATUS } from 'react-joyride';
import type { EventData } from 'react-joyride';
import { useAuthStore } from '../../store/authStore';
import { useTourStore } from '../../store/tourStore';
import { normalizeRol } from '../../config/roles';
import { buildTourSteps } from './tourSteps';

function tourSeenKey(rolNormalizado: string) {
  return `sat_tour_seen_${rolNormalizado}`;
}

/**
 * Tour guiado de bienvenida (onboarding). Se monta una sola vez dentro del
 * layout autenticado y arranca automáticamente la primera vez que cada rol
 * visita el sistema (persistiendo en localStorage). También puede
 * relanzarse manualmente desde el menú de perfil ("Ver tutorial").
 */
export const OnboardingTour = () => {
  const user = useAuthStore((s) => s.user);
  const run       = useTourStore((s) => s.run);
  const startTour = useTourStore((s) => s.startTour);
  const stopTour  = useTourStore((s) => s.stopTour);

  const rolNorm = normalizeRol(user?.rol);
  const steps = useMemo(() => (rolNorm ? buildTourSteps(rolNorm) : []), [rolNorm]);

  // Arranca automáticamente la primera vez que este rol visita el sistema.
  useEffect(() => {
    if (!user || !rolNorm || user.requiresPasswordSetup) return;
    if (localStorage.getItem(tourSeenKey(rolNorm))) return;

    // pequeño retraso para que el layout (nav, botones) ya esté montado en el DOM
    const timer = setTimeout(() => startTour(), 700);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolNorm, user?.requiresPasswordSetup]);

  const handleEvent = (data: EventData) => {
    if (data.status === STATUS.FINISHED || data.status === STATUS.SKIPPED) {
      stopTour();
      if (rolNorm) localStorage.setItem(tourSeenKey(rolNorm), '1');
    }
  };

  if (!user || steps.length === 0) return null;

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      scrollToFirstStep
      onEvent={handleEvent}
      locale={{
        back: 'Atrás',
        close: 'Cerrar',
        last: 'Finalizar',
        next: 'Siguiente',
        nextWithProgress: 'Siguiente ({current} de {total})',
        skip: 'Saltar tutorial',
      }}
      options={{
        primaryColor: '#C0392B',
        zIndex: 10000,
        showProgress: true,
        buttons: ['back', 'close', 'primary', 'skip'],
      }}
    />
  );
};

export default OnboardingTour;
