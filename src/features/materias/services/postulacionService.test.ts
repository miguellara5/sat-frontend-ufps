import { describe, it, expect, vi, beforeEach } from 'vitest';
import { followupApi } from '../../../lib/axios';
import { useAuthStore } from '../../../store/authStore';
import { getAuthenticatedActor, postulacionService } from './postulacionService';

describe('postulacionService - envío de actorRole y actorCode', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.getState().logout();
  });

  it('envia actorRole y actorCode del usuario autenticado al actualizar estado', async () => {
    useAuthStore.setState({
      token: 'jwt-test',
      user: {
        id: 'u-1',
        username: 'carolina.vasquez@ufps.edu.co',
        email: 'carolina.vasquez@ufps.edu.co',
        rol: 'PSICOLOGO',
        nombre: 'Carolina Vásquez',
      },
      isInitialized: true,
    });

    const putSpy = vi.spyOn(followupApi, 'put').mockResolvedValueOnce({
      data: { id: 'app-1', status: 'ATENDIDO' },
    });

    await postulacionService.actualizarEstado('app-1', 'ATENDIDO', 'Sesión realizada');

    expect(getAuthenticatedActor()).toEqual({
      actorRole: 'PSICOLOGO',
      actorCode: 'carolina.vasquez@ufps.edu.co',
    });
    expect(putSpy).toHaveBeenCalledWith(
      '/postulaciones/app-1/estado',
      expect.objectContaining({
        estado: 'ATENDIDO',
        observacion: 'Sesión realizada',
        actorRole: 'PSICOLOGO',
        actorCode: 'carolina.vasquez@ufps.edu.co',
      }),
    );
  });

  it('usa username cuando email no esta definido en la sesion', async () => {
    useAuthStore.setState({
      token: 'jwt-test',
      user: {
        id: 'u-2',
        username: 'letrujil@ufps.edu.co',
        rol: 'VICERRECTOR',
        nombre: 'Vicerrector',
      },
      isInitialized: true,
    });

    const putSpy = vi.spyOn(followupApi, 'put').mockResolvedValueOnce({
      data: { id: 'app-2', status: 'EN_REVISION' },
    });

    await postulacionService.actualizarEstado('app-2', 'EN_REVISION');

    expect(putSpy).toHaveBeenCalledWith(
      '/postulaciones/app-2/estado',
      expect.objectContaining({
        estado: 'EN_REVISION',
        actorRole: 'VICERRECTOR',
        actorCode: 'letrujil@ufps.edu.co',
      }),
    );
  });
});
