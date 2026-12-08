import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PostulacionStepper } from './PostulacionStepper';
import { buildStudentTimeline } from '../utils/estudianteUtils';
import type { StudentApplicationItem } from '../types/estudianteTypes';

describe('PostulacionStepper y títulos del Histórico (T56)', () => {
  it('muestra encabezado detallado, pasos con fecha, actor y datos propios cuando existe historialEstados y deja grises sin fecha los no alcanzados', () => {
    const app: StudentApplicationItem = {
      id: 'app-hist-1',
      studentCode: '1066000005',
      studentName: 'Valentina Castro',
      programCode: '2118',
      applicantCode: 'docente@ufps.edu.co',
      applicantRole: 'DOCENTE',
      servicio: 'MEDICINA',
      reason: 'Seguimiento médico preventivo',
      status: 'NOTIFICADO_PARA_CITA',
      profesionalEmail: 'nathalia.cardenas@ufps.edu.co',
      notes: 'Cita 12/12/2026 10:00 AM · Consultorio 3',
      createdAt: '2026-12-01T08:00:00Z',
      updatedAt: '2026-12-03T14:30:00Z',
      historialEstados: [
        {
          estado: 'SIN_ATENDER',
          fecha: '2026-12-01T08:00:00Z',
          rolActor: 'DOCENTE',
          codigoActor: 'docente@ufps.edu.co',
          observacion: 'Postulación inicial',
        },
        {
          estado: 'EN_REVISION',
          fecha: '2026-12-02T09:15:00Z',
          rolActor: 'VICERRECTOR',
          codigoActor: 'letrujil@ufps.edu.co',
          observacion: 'Asignada a medicina',
        },
        {
          estado: 'NOTIFICADO_PARA_CITA',
          fecha: '2026-12-03T14:30:00Z',
          rolActor: 'MEDICO',
          codigoActor: 'nathalia.cardenas@ufps.edu.co',
          observacion: 'Cita 12/12/2026 10:00 AM · Consultorio 3',
        },
      ],
    };

    render(<PostulacionStepper applications={[app]} />);

    expect(screen.getByTestId('stepper-stage-label')).toHaveTextContent(
      'Cita agendada con nathalia.cardenas@ufps.edu.co',
    );
    expect(screen.getByTestId('stepper-origin-label')).toHaveTextContent(
      'Postulado por Docente: docente@ufps.edu.co',
    );
    expect(screen.getByTestId('active-postulation-stepper').textContent).toContain('Medicina');
    expect(screen.getByTestId('active-postulation-stepper').textContent).not.toContain('Psicología');

    const stepPostulado = screen.getByTestId('stepper-step-SIN_ATENDER');
    expect(stepPostulado).toHaveAttribute('data-step-state', 'completed');
    expect(stepPostulado.textContent).toContain('Docente: docente@ufps.edu.co');
    expect(stepPostulado.textContent).toContain('Seguimiento médico preventivo');

    const stepRevision = screen.getByTestId('stepper-step-EN_REVISION');
    expect(stepRevision).toHaveAttribute('data-step-state', 'completed');
    expect(stepRevision.textContent).toContain('Vicerrectoría: letrujil@ufps.edu.co');

    const stepCita = screen.getByTestId('stepper-step-NOTIFICADO_PARA_CITA');
    expect(stepCita).toHaveAttribute('data-step-state', 'current');
    expect(stepCita.textContent).toContain('Medicina: nathalia.cardenas@ufps.edu.co');
    expect(stepCita.textContent).toContain('Cita 12/12/2026 10:00 AM · Consultorio 3');

    const stepAtendido = screen.getByTestId('stepper-step-ATENDIDO');
    expect(stepAtendido).toHaveAttribute('data-step-state', 'pending');
    expect(stepAtendido.textContent).not.toContain('Sin registro de fecha');
    expect(stepAtendido.textContent).not.toContain('2026');
  });

  it('en postulacion antigua sin historial solo fecha el paso actual y muestra Sin registro de fecha en los anteriores sin inventar servicio', () => {
    const legacyApp: StudentApplicationItem = {
      id: 'app-legacy',
      studentCode: '1066000005',
      studentName: 'Valentina Castro',
      programCode: '2118',
      applicantCode: '1066000005',
      applicantRole: 'ESTUDIANTE',
      reason: 'Apoyo por rendimiento',
      status: 'EN_REVISION',
      updatedAt: '2026-11-15T16:00:00Z',
    };

    render(<PostulacionStepper applications={[legacyApp]} />);

    expect(screen.getByTestId('stepper-stage-label')).toHaveTextContent(
      'En revisión por Vicerrectoría',
    );
    expect(screen.getByTestId('stepper-origin-label')).toHaveTextContent('Autopostulación');
    expect(screen.getByTestId('active-postulation-stepper').textContent).toContain('Bienestar');
    expect(screen.getByTestId('active-postulation-stepper').textContent).not.toContain('Psicología');

    const stepPostulado = screen.getByTestId('stepper-step-SIN_ATENDER');
    expect(stepPostulado.textContent).toContain('Sin registro de fecha');

    const stepRevision = screen.getByTestId('stepper-step-EN_REVISION');
    expect(stepRevision).toHaveAttribute('data-step-state', 'current');
    expect(stepRevision.textContent).not.toContain('Sin registro de fecha');
    expect(stepRevision.textContent).toContain('2026');

    const stepCita = screen.getByTestId('stepper-step-NOTIFICADO_PARA_CITA');
    expect(stepCita).toHaveAttribute('data-step-state', 'pending');
    expect(stepCita.textContent).not.toContain('Sin registro de fecha');
  });

  it('muestra selector cuando hay varias postulaciones abiertas con la mas reciente por defecto y permite cambiar', async () => {
    const user = userEvent.setup();
    const olderOpen: StudentApplicationItem = {
      id: 'app-older',
      studentCode: '1066000005',
      studentName: 'Valentina Castro',
      programCode: '2118',
      applicantCode: 'docente@ufps.edu.co',
      applicantRole: 'DOCENTE',
      servicio: 'PSICOLOGIA',
      reason: 'Estrés académico',
      status: 'EN_REVISION',
      updatedAt: '2026-12-01T10:00:00Z',
    };
    const newerOpen: StudentApplicationItem = {
      id: 'app-newer',
      studentCode: '1066000005',
      studentName: 'Valentina Castro',
      programCode: '2118',
      applicantCode: '1066000005',
      applicantRole: 'ESTUDIANTE',
      servicio: 'MEDICINA',
      reason: 'Consulta médica general',
      status: 'SIN_ATENDER',
      updatedAt: '2026-12-05T15:00:00Z',
    };

    render(<PostulacionStepper applications={[olderOpen, newerOpen]} />);

    const selector = screen.getByTestId('active-postulation-selector') as HTMLSelectElement;
    expect(selector.value).toBe('app-newer');
    expect(within(screen.getByTestId('active-postulation-stepper')).getByTestId('stepper-origin-label')).toHaveTextContent(
      'Autopostulación',
    );

    await user.selectOptions(selector, 'app-older');
    expect(screen.getByTestId('stepper-origin-label')).toHaveTextContent(
      'Postulado por Docente: docente@ufps.edu.co',
    );
    expect(screen.getByTestId('stepper-stage-label')).toHaveTextContent(
      'En revisión por Vicerrectoría',
    );
  });

  it('buildStudentTimeline conserva estado del momento en el primer evento con historial y usa Postulación (estado actual: X) en legadas sin historial', () => {
    const withHistory: StudentApplicationItem = {
      id: 'app-h',
      studentCode: '1066000005',
      studentName: 'Valentina Castro',
      programCode: '2118',
      applicantCode: '1066000005',
      applicantRole: 'ESTUDIANTE',
      servicio: 'PSICOLOGIA',
      reason: 'Acompañamiento',
      status: 'ATENDIDO',
      historialEstados: [
        { estado: 'SIN_ATENDER', fecha: '2026-11-01T08:00:00Z', rolActor: 'ESTUDIANTE', codigoActor: '1066000005' },
        { estado: 'ATENDIDO', fecha: '2026-11-05T10:00:00Z', rolActor: 'PSICOLOGO', codigoActor: 'carolina@ufps.edu.co' },
      ],
    };
    const legacyNoHistory: StudentApplicationItem = {
      id: 'app-l',
      studentCode: '1066000005',
      studentName: 'Valentina Castro',
      programCode: '2118',
      applicantCode: 'docente@ufps.edu.co',
      applicantRole: 'DOCENTE',
      servicio: 'MEDICINA',
      reason: 'Valoración',
      status: 'EN_REVISION',
      updatedAt: '2026-10-10T09:00:00Z',
    };

    const events = buildStudentTimeline({
      applications: [withHistory, legacyNoHistory],
      riskHistory: [],
    });

    const firstHistoryEvent = events.find((e) => e.id === 'app-app-h-hist-0');
    expect(firstHistoryEvent?.titulo).toContain('Autopostulación registrada');
    expect(firstHistoryEvent?.etiqueta).toBe('Sin atender');

    const legacyEvent = events.find((e) => e.id === 'app-app-l');
    expect(legacyEvent?.titulo).toContain('Postulación (estado actual: En revisión)');
    expect(legacyEvent?.etiqueta).toBe('En revisión');
  });
});
