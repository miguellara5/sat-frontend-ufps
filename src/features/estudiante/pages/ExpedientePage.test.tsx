import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ExpedientePage } from './ExpedientePage';
import { estudiantePortalService } from '../services/estudiantePortalService';
import { useAuthStore } from '../../../store/authStore';
import type { StudentDossier } from '../types/estudianteTypes';

const sampleDossier: StudentDossier = {
  datosPersonales: {
    codigo: '1152101',
    documento: '1090123456',
    primerNombre: 'Juan',
    segundoNombre: null,
    primerApellido: 'Perez',
    segundoApellido: 'Gomez',
    correo: 'juan@ufps.edu.co',
    programa: 'Ingeniería de Sistemas',
    semestre: '5',
    telefono: '3151234567',
    direccion: 'Calle 10 # 5-20',
    correoPersonal: 'juan@gmail.com',
    contactoEmergencia: { nombre: 'Maria Gomez', telefono: '3109876543' },
    actualizadoEn: null,
    edicionDisponible: true,
  },
  academico: {
    codigo: '1152101',
    fechaIngreso: '2024-1',
    estadoMatricula: 'MATRICULADO',
    semestresCursados: 4,
    promedioPonderado: 3.82,
    creditosAprobados: 64,
    periodos: [{ periodo: '2024-1', estado: 'CURSADO', promedio: 3.82, creditos: 16 }],
  },
  materias: [
    {
      codigo: '080300',
      nombre: 'ESTRUCTURAS DE DATOS',
      creditos: 4,
      semestre: 3,
      grupo: '1',
      horario: 'MJ 14:00-16:00',
      codigoDocente: '10000002',
    },
  ],
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/estudiante/expediente']}>
        <Routes>
          <Route path="/estudiante/expediente" element={<ExpedientePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ExpedientePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({
      token: 'fake-jwt',
      user: {
        id: '1152101',
        username: '1152101',
        nombre: 'Juan Perez',
        email: 'juan@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
    });
  });

  it('consolida datos personales, permanencia, materias y accesos a historias y seguimiento', async () => {
    vi.spyOn(estudiantePortalService, 'getDossier').mockResolvedValue({
      data: sampleDossier,
      isDemo: false,
    });

    renderPage();

    expect(await screen.findByText('Juan Perez Gomez')).toBeInTheDocument();
    expect(screen.getByText('MATRICULADO')).toBeInTheDocument();
    expect(screen.getByText('3.82')).toBeInTheDocument();
    expect(screen.getByText('ESTRUCTURAS DE DATOS')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Historia Médica/i })).toHaveAttribute(
      'href',
      '/estudiante/historia-clinica',
    );
    expect(screen.getByRole('link', { name: /Historia Psicológica/i })).toHaveAttribute(
      'href',
      '/estudiante/historia-psicologica',
    );
    expect(screen.getByRole('link', { name: /Historia Familiar/i })).toHaveAttribute(
      'href',
      '/estudiante/historia-familiar',
    );
  });

  it('muestra estado de error si falla la carga del expediente', async () => {
    vi.spyOn(estudiantePortalService, 'getDossier').mockRejectedValue(
      new Error('Fallo de red'),
    );

    renderPage();

    expect(
      await screen.findByText(/No se pudo cargar tu expediente estudiantil/i),
    ).toBeInTheDocument();
  });
});
