import { create } from 'zustand';

interface TourState {
  /** true mientras el tour de bienvenida está corriendo. */
  run: boolean;
  startTour: () => void;
  stopTour: () => void;
}

/**
 * Controla el tour de onboarding (react-joyride). Se usa tanto para
 * arrancarlo automáticamente en el primer ingreso de cada rol, como para
 * relanzarlo manualmente desde el menú de perfil ("Ver tutorial").
 */
export const useTourStore = create<TourState>()((set) => ({
  run: false,
  startTour: () => set({ run: true }),
  stopTour: () => set({ run: false }),
}));
