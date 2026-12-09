import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { VicerrectorEstudiantesTable } from './VicerrectorEstudiantesTable';
import { getEstadoEstudianteDisplay } from '../../../utils/estadoEstudiante';

describe('getEstadoEstudianteDisplay', () => {
  it('retorna Activo cuando activo es true', () => {
    expect(getEstadoEstudianteDisplay(true, 'MATRICULA INCLUSIONES-CANCELACIONES').label).toBe('Activo');
  });

  it('retorna Inactivo cuando activo es false', () => {
    expect(getEstadoEstudianteDisplay(false, 'RETIRADO').label).toBe('Inactivo');
  });

  it('retorna Sin dato cuando activo es null o estado es no proporcionado', () => {
    expect(getEstadoEstudianteDisplay(null, 'no proporcionado').label).toBe('Sin dato');
    expect(getEstadoEstudianteDisplay(undefined, 'no proporcionado').label).toBe('Sin dato');
    expect(getEstadoEstudianteDisplay(undefined, null).label).toBe('Sin dato');
  });
});

describe('VicerrectorEstudiantesTable - estado activo nullable', () => {
  it('muestra Activo, Inactivo y Sin dato para los tres casos de activo (true, false, null)', () => {
    render(
      <MemoryRouter>
        <VicerrectorEstudiantesTable
          periodoLabel="2026-I"
          estudiantes={[
            {
              codigoEstudiante: '1152001',
              documento: '',
              nombre: 'Ana',
              apellido: 'Activa',
              programa: '115',
              nombrePrograma: 'INGENIERÍA DE SISTEMAS',
              nivelRiesgo: 'AC012',
              nivelRiesgoLabel: 'AC012',
              promedio: 3.1,
              esAc012: true,
              estado: 'MATRICULA INCLUSIONES-CANCELACIONES',
              activo: true,
              periodo: '2026-I',
            },
            {
              codigoEstudiante: '1152002',
              documento: '',
              nombre: 'Luis',
              apellido: 'Desconocido',
              programa: '115',
              nombrePrograma: 'INGENIERÍA DE SISTEMAS',
              nivelRiesgo: 'AC012',
              nivelRiesgoLabel: 'AC012',
              promedio: 2.8,
              esAc012: true,
              estado: 'no proporcionado',
              activo: null,
              periodo: '2026-I',
            },
            {
              codigoEstudiante: '1152003',
              documento: '',
              nombre: 'Sara',
              apellido: 'Inactiva',
              programa: '115',
              nombrePrograma: 'INGENIERÍA DE SISTEMAS',
              nivelRiesgo: 'ROJO',
              nivelRiesgoLabel: 'Crítico',
              promedio: 1.9,
              esAc012: false,
              estado: 'RETIRADO',
              activo: false,
              periodo: '2026-I',
            },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Activo')).toBeInTheDocument();
    expect(screen.getByText('Sin dato')).toBeInTheDocument();
    expect(screen.getByText('Inactivo')).toBeInTheDocument();
  });

  it('muestra badge Notas simuladas solo cuando fuenteNotas es SIMULADA', () => {
    render(
      <MemoryRouter>
        <VicerrectorEstudiantesTable
          periodoLabel="2026-I"
          estudiantes={[
            {
              codigoEstudiante: '1152100',
              documento: '1090001',
              nombre: 'Laura',
              apellido: 'Pinto',
              programa: '115',
              nombrePrograma: 'INGENIERÍA DE SISTEMAS',
              nivelRiesgo: 'AC012',
              nivelRiesgoLabel: 'AC012',
              promedio: 2.4,
              esAc012: true,
              estado: 'MATRICULADO',
              activo: true,
              periodo: '2026-I',
              fuenteDatos: 'SIA',
              fuenteNotas: 'SIMULADA',
            },
            {
              codigoEstudiante: '1152101',
              documento: '1090002',
              nombre: 'Carlos',
              apellido: 'Real',
              programa: '115',
              nombrePrograma: 'INGENIERÍA DE SISTEMAS',
              nivelRiesgo: 'VERDE',
              nivelRiesgoLabel: 'Sin riesgo',
              promedio: 4.1,
              esAc012: false,
              estado: 'MATRICULADO',
              activo: true,
              periodo: '2026-I',
              fuenteDatos: 'SIA',
              fuenteNotas: 'SIA',
            },
          ]}
        />
      </MemoryRouter>,
    );

    const badges = screen.getAllByText('Notas simuladas');
    expect(badges).toHaveLength(1);
  });
});
