import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ActividadesPage from './ActividadesPage';
import { actividadService, type Actividad } from '../services/actividadService';
import { adminService } from '../../admin/services/adminService';
import { postulacionService } from '../../materias/services/postulacionService';
import { useAuthStore } from '../../../store/authStore';
import RoleRoute from '../../../routes/RoleRoute';

const sampleActivity: Actividad = {
  id: 'act-1',
  title: 'Taller de técnicas de estudio',
  description: 'Sesión grupal de bienestar',
  date: '2026-12-20',
  time: '10:00',
  location: 'Auditorio',
  type: 'EVENT',
  activo: true,
  cantidadAsistentes: 2,
  attendees: ['1066000001', '1066000002'],
  attendance: { '1066000001': 'ASISTIO' },
  creatorCode: 'letrujil@ufps.edu.co',
  creatorName: 'Vicerrector',
  creatorRole: 'VICERRECTOR',
  createdAt: '2026-12-01T08:00:00Z',
  updatedAt: '2026-12-01T08:00:00Z',
};

function renderWithRole(rol: string) {
  useAuthStore.setState({
    token: 'fake-jwt',
    user: {
      id: 'u1',
      username: 'usuario@ufps.edu.co',
      nombre: 'Profesional',
      email: 'usuario@ufps.edu.co',
      rol,
    },
  });

  return render(
    <MemoryRouter initialEntries={['/actividades']}>
      <Routes>
        <Route element={<RoleRoute roles={['VICERRECTOR', 'PSICOLOGO', 'MEDICO']} />}>
          <Route path="/actividades" element={<ActividadesPage />} />
        </Route>
        <Route path="/materias" element={<div>Redirigido</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ActividadesPage - marcado de asistencia', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(actividadService, 'listar').mockResolvedValue([sampleActivity]);
    vi.spyOn(actividadService, 'getAsistentes').mockResolvedValue([
      { codigoEstudiante: '1066000001' },
      { codigoEstudiante: '1066000002' },
    ]);
    vi.spyOn(adminService, 'listarUsuarios').mockResolvedValue([]);
    vi.spyOn(postulacionService, 'listar').mockResolvedValue([]);
  });

  it('permite marcar ASISTIO y NO_ASISTIO desde el modal de asistencia', async () => {
    const user = userEvent.setup();
    const markSpy = vi.spyOn(actividadService, 'marcarAsistencia').mockResolvedValue();

    renderWithRole('PSICOLOGO');

    expect(await screen.findByText('Taller de técnicas de estudio')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Asistencia/i }));

    expect(await screen.findByText('1066000001')).toBeInTheDocument();
    expect(screen.getByText('1066000002')).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();

    const noAsistioButtons = screen.getAllByRole('button', { name: 'No asistió' });
    await user.click(noAsistioButtons[1]);

    await waitFor(() => {
      expect(markSpy).toHaveBeenCalledWith('act-1', '1066000002', 'NO_ASISTIO');
    });
    expect(await screen.findByText('Asistencia actualizada correctamente.')).toBeInTheDocument();
  });

  it('muestra error real si falla marcarAsistencia', async () => {
    const user = userEvent.setup();
    vi.spyOn(actividadService, 'marcarAsistencia').mockRejectedValueOnce(new Error('Error 500'));

    renderWithRole('MEDICO');

    expect(await screen.findByText('Taller de técnicas de estudio')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Asistencia/i }));
    await screen.findByText('1066000002');

    const asistioButtons = screen.getAllByRole('button', { name: 'Asistió' });
    await user.click(asistioButtons[1]);

    expect(await screen.findByText('Error al marcar asistencia.')).toBeInTheDocument();
  });

  it('permite acceso a VICERRECTOR y bloquea a DOCENTE', async () => {
    const { unmount } = renderWithRole('VICERRECTOR');
    expect(await screen.findByText('Taller de técnicas de estudio')).toBeInTheDocument();
    unmount();

    renderWithRole('DOCENTE');
    expect(await screen.findByText('Redirigido')).toBeInTheDocument();
  });
});
