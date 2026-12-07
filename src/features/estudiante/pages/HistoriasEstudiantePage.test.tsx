import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import {
  HistoriaFamiliarEstudiantePage,
  HistoriaMedicaEstudiantePage,
  HistoriaPsicologicaEstudiantePage,
} from './HistoriasEstudiantePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { followupApi } from '../../../lib/axios';
import { useAuthStore } from '../../../store/authStore';

function renderRoute(path: string, element: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path} element={element} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('HistoriasEstudiantePage (solo lectura y propio estudiante)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'jwt-student',
      user: {
        id: '1066000005',
        username: '1066000005',
        nombre: 'Sebastián Peña',
        email: 'sebastian.pena@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
      isInitialized: true,
    });
  });

  it('muestra la historia medica en modo solo lectura consultando solo el codigo propio', async () => {
    const getSpy = vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: {
        id: 'med-1',
        studentCode: '1066000005',
        antecedentesPatologicos: 'Ninguno relevante',
        antecedentesFarmacologicos: 'Sin medicación actual',
        antecedentesQuirurgicos: 'Sin cirugías',
        antecedentesAlergicos: 'Polen',
        antecedentesTraumaticos: 'Ninguno',
        observaciones: 'Control general estable',
        medicoCode: 'MED01',
        createdAt: '2026-06-01T10:00:00Z',
        updatedAt: '2026-06-05T10:00:00Z',
      },
    });

    renderRoute('/estudiante/historia-clinica', <HistoriaMedicaEstudiantePage />);

    expect(await screen.findByText('Control general estable')).toBeInTheDocument();
    expect(screen.getByText('Solo lectura · Tu registro')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /guardar|editar|crear/i })).not.toBeInTheDocument();
    expect(getSpy).toHaveBeenCalledWith('/medical-history/student/1066000005');
  });

  it('nunca muestra registros de otro estudiante si el endpoint retorna un codigo ajeno', async () => {
    vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: {
        id: 'fam-other',
        studentCode: '9999999999',
        composicionFamiliar: 'Dato confidencial de otro estudiante',
        relacionesFamiliares: 'No debe verse',
        antecedentesRelevantes: 'Privado',
        psicologoCode: 'PSI01',
        updatedAt: '2026-06-01T10:00:00Z',
      },
    });

    renderRoute('/estudiante/historia-familiar', <HistoriaFamiliarEstudiantePage />);

    expect(
      await screen.findByText(/No tienes una historia familiar registrada/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Dato confidencial de otro estudiante'),
    ).not.toBeInTheDocument();
  });

  it('filtra historia psicologica al propio estudiante y muestra vacio si el endpoint falla', async () => {
    vi.spyOn(followupApi, 'get').mockResolvedValueOnce({
      data: [
        {
          id: 'psi-own',
          studentCode: '1066000005',
          motivoConsulta: 'ACADEMICO',
          fecha: '2026-06-10',
          problematicaActual: 'Manejo del tiempo',
          diagnostico: 'En seguimiento',
          abordajePsicoterapeutico: 'Orientación individual',
          pronostico: 'Favorable',
          planTrabajo: 'Sesiones quincenales',
          psicologoCode: 'PSI01',
          createdAt: '2026-06-10T10:00:00Z',
          updatedAt: '2026-06-10T10:00:00Z',
        },
        {
          id: 'psi-other',
          studentCode: '1066000001',
          motivoConsulta: 'EMOCIONAL',
          fecha: '2026-06-10',
          problematicaActual: 'Registro de otro estudiante',
          diagnostico: 'Privado',
          abordajePsicoterapeutico: 'Privado',
          pronostico: 'Privado',
          planTrabajo: 'Privado',
          psicologoCode: 'PSI01',
          createdAt: '2026-06-10T10:00:00Z',
          updatedAt: '2026-06-10T10:00:00Z',
        },
      ],
    });

    renderRoute('/estudiante/historia-psicologica', <HistoriaPsicologicaEstudiantePage />);

    expect(await screen.findByText('Manejo del tiempo')).toBeInTheDocument();
    expect(screen.queryByText('Registro de otro estudiante')).not.toBeInTheDocument();

    // Si falla el endpoint, devuelve arreglo vacio sin errores
    vi.spyOn(followupApi, 'get').mockRejectedValueOnce(new Error('403'));
    const fallback = await estudiantePortalService.getPsychologicalHistory('1066000005');
    expect(fallback).toEqual([]);
  });
});
