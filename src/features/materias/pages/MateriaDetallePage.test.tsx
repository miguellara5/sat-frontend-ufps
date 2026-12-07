import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MateriaDetallePage } from './MateriaDetallePage';
import { siaApi, followupApi } from '../../../lib/axios';
import { riesgoService } from '../../alerts/services/riesgoService';
import { useAuthStore } from '../../../store/authStore';

vi.mock('../../../lib/axios', () => ({
  siaApi: {
    get: vi.fn(),
  },
  alertsApi: {
    get: vi.fn(),
    post: vi.fn(),
  },
  followupApi: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

describe('MateriaDetallePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(followupApi.get).mockResolvedValue({ data: [] });
    useAuthStore.setState({
      user: {
        id: 'doc-1',
        username: 'docente@ufps.edu.co',
        nombre: 'Prof. Sistemas',
        rol: 'DOCENTE',
      },
      token: 'jwt-test',
    });
  });

  it('muestra los niveles del snapshot oficial porDocente y deja sin nivel a quien no esta en snapshot', async () => {
    vi.mocked(siaApi.get).mockImplementation(async (url: string) => {
      if (url.includes('/sia/docentes/email/')) {
        return {
          data: {
            codigo: 'DOC-77',
            documento: '77',
            nombre: 'Prof',
            apellido: 'Sistemas',
            correo: 'docente@ufps.edu.co',
            esActivo: true,
          },
        };
      }
      if (url.includes('/cursos/')) {
        return {
          data: {
            totalPaginas: 1,
            estudiantes: [
              { codigo: '1151001', documento: '1', nombre: 'Laura', apellido: 'Critica', correo: 'l@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 4.5 },
              { codigo: '1151002', documento: '2', nombre: 'Mateo', apellido: 'SinSnap', correo: 'm@ufps.edu.co', programa: '2118', estado: 'MATRICULADO', ac012: 'N', promedio: 1.3 },
            ],
          },
        };
      }
      return { data: [] };
    });

    vi.spyOn(riesgoService, 'sync').mockResolvedValueOnce({
      programa: '2118',
      periodo: '2026-I',
      sincronizados: 1,
    });
    const spyPorDocente = vi.spyOn(riesgoService, 'porDocente').mockResolvedValueOnce({
      periodo: '2026-I',
      semaforo: { sinRiesgo: 0, leve: 0, moderado: 0, critico: 1, ac012: 0 },
      total: 1,
      estudiantes: [
        {
          codigoEstudiante: '1151001',
          documento: '1',
          nombre: 'Laura',
          apellido: 'Critica',
          programa: '2118',
          nombrePrograma: 'INGENIERIA DE SISTEMAS',
          nivelRiesgo: 'ROJO',
          nivelRiesgoLabel: 'Crítico',
          promedio: 1.9,
          esAc012: false,
          estado: 'MATRICULADO',
          periodo: '2026-I',
        },
      ],
    });

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/materias/2118-070200-A',
            state: {
              materia: {
                id: '2118-070200-A',
                codigo: '070200',
                nombre: 'Estructuras de Datos',
                grupo: 'A',
                programa: 'INGENIERÍA DE SISTEMAS',
                totalEstudiantes: 2,
                semestre: '2026-I',
                docenteId: 'DOC-77',
              },
            },
          },
        ]}
      >
        <Routes>
          <Route path="/materias/:id" element={<MateriaDetallePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('1151001')).toBeInTheDocument();
      expect(screen.getByText('1151002')).toBeInTheDocument();
    });

    expect(spyPorDocente).toHaveBeenCalledWith('DOC-77', '2026-I');

    const filaLaura = screen.getByText('1151001').closest('tr')!;
    expect(filaLaura).toHaveTextContent('Crítico');

    const filaMateo = screen.getByText('1151002').closest('tr')!;
    expect(filaMateo).not.toHaveTextContent('Crítico');
    expect(filaMateo).not.toHaveTextContent('Moderado');
    expect(filaMateo).not.toHaveTextContent('Leve');
    expect(filaMateo).not.toHaveTextContent('AC012');
  });
});
