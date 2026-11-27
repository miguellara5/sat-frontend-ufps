import axios from 'axios';
import type { RiskSemaphoreLevel } from '../types/estudianteTypes';

export interface GradeStyle {
  label: string;
  badgeClass: string;
  category: 'verde' | 'naranja' | 'rojo' | 'gris';
}

/**
 * Regla de colores para notas:
 * >= 4.0 verde, 3.0 a 3.9 naranja, < 3.0 rojo, sin nota gris.
 */
export function getGradeStyle(grade: number | null | undefined): GradeStyle {
  if (grade === null || grade === undefined || Number.isNaN(grade)) {
    return {
      label: 'Sin nota',
      badgeClass: 'bg-gray-100 text-gray-600 border-gray-200',
      category: 'gris',
    };
  }
  if (grade >= 4.0) {
    return {
      label: grade.toFixed(1),
      badgeClass: 'bg-green-100 text-green-800 border-green-300',
      category: 'verde',
    };
  }
  if (grade >= 3.0) {
    return {
      label: grade.toFixed(1),
      badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
      category: 'naranja',
    };
  }
  return {
    label: grade.toFixed(1),
    badgeClass: 'bg-red-100 text-red-800 border-red-300',
    category: 'rojo',
  };
}

export interface SemaphoreStyle {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export const SEMAPHORE_STYLES: Record<RiskSemaphoreLevel, SemaphoreStyle> = {
  VERDE: {
    label: 'Sin riesgo',
    bg: 'bg-green-50',
    text: 'text-green-800',
    border: 'border-green-200',
    dot: 'bg-green-500',
  },
  AMARILLO: {
    label: 'Riesgo leve',
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    border: 'border-yellow-300',
    dot: 'bg-yellow-400',
  },
  NARANJA: {
    label: 'Riesgo moderado',
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-300',
    dot: 'bg-orange-500',
  },
  ROJO: {
    label: 'Riesgo crítico',
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-300',
    dot: 'bg-red-600',
  },
  AC012: {
    label: 'AC012',
    bg: 'bg-gray-900',
    text: 'text-white',
    border: 'border-gray-800',
    dot: 'bg-black',
  },
};

export function getSemaphoreStyle(level: RiskSemaphoreLevel): SemaphoreStyle {
  return SEMAPHORE_STYLES[level] ?? SEMAPHORE_STYLES.VERDE;
}

/**
 * Fallback a datos de demostración solo cuando el endpoint no está desplegado
 * (404, 502, 503 o sin conexión). Un 403 o una validación (400) nunca se reemplazan por mock.
 */
export function shouldFallbackToMock(error: unknown): boolean {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return true;
    }
    const status = error.response.status;
    return status === 404 || status === 502 || status === 503;
  }
  return false;
}

export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (error.response?.status === 403) {
      return 'No tienes permisos para acceder o modificar esta información.';
    }
    if (error.response?.status === 503) {
      return 'La edición de datos de contacto no está habilitada en este entorno.';
    }
    if (error.response?.status === 400) {
      return 'Revisa los datos ingresados; algunos campos no cumplen las validaciones.';
    }
  }
  return fallback;
}

export function isUpcomingDate(dateStr: string): boolean {
  const parsed = new Date(`${dateStr}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() >= Date.now();
}
