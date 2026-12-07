import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppTopNav } from './AppTopNav';
import { useAuthStore } from '../../store/authStore';

describe('AppTopNav - rol ESTUDIANTE', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: 'fake-token',
      user: {
        id: '1',
        username: '1066000001',
        nombre: 'Laura Suárez',
        email: 'laura@ufps.edu.co',
        rol: 'ESTUDIANTE',
      },
    });
  });

  it('resalta solo el item activo y no mantiene Mi estado activo en subrutas', () => {
    render(
      <MemoryRouter initialEntries={['/estudiante/datos-personales']}>
        <AppTopNav />
      </MemoryRouter>,
    );

    const miEstado = screen.getByRole('link', { name: 'Mi estado' });
    const misDatos = screen.getByRole('link', { name: 'Mis datos' });
    const academico = screen.getByRole('link', { name: 'Académico' });

    expect(miEstado.getAttribute('aria-current')).toBeNull();
    expect(misDatos.getAttribute('aria-current')).toBe('page');
    expect(academico.getAttribute('aria-current')).toBeNull();
  });

  it('resalta Academico cuando se navega a Permanencia y Seguimiento en Reuniones', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/estudiante/permanencia']}>
        <AppTopNav />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Académico' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Mi estado' }).getAttribute('aria-current')).toBeNull();
    unmount();

    render(
      <MemoryRouter initialEntries={['/estudiante/reuniones']}>
        <AppTopNav />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Seguimiento' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Mi estado' }).getAttribute('aria-current')).toBeNull();
  });
});
