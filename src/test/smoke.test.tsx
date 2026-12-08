import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../components/ui/Badge';

describe('Entorno de pruebas frontend', () => {
  it('renderiza componentes UI con Testing Library', () => {
    render(<Badge color="green">Sin riesgo</Badge>);
    expect(screen.getByText('Sin riesgo')).toBeInTheDocument();
  });
});
