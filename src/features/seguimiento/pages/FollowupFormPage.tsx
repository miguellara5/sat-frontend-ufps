import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../../lib/axios';

const TIPOS_SEGUIMIENTO = [
  'ACADEMICO',
  'PSICOLOGICO',
  'MEDICO',
  'TUTORIA',
  'ALERTA_TEMPRANA',
  'OTRO',
];

interface FormData {
  codigoEstudiante: string;
  tipo: string;
  descripcion: string;
}

export default function FollowupFormPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData>({ codigoEstudiante: '', tipo: '', descripcion: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.codigoEstudiante.trim() || !form.tipo || !form.descripcion.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }
    setLoading(true);
    try {
      await apiClient.post('/api/binnacle', form);
      setSuccess(true);
    } catch {
      setError('No se pudo guardar la entrada. Verifica los datos e intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center gap-6 py-16">
        <div className="w-20 h-20 rounded-full bg-tertiary-container flex items-center justify-center">
          <span className="material-symbols-outlined text-4xl text-on-tertiary-container">check_circle</span>
        </div>
        <div className="text-center">
          <h2 className="font-headline font-extrabold text-2xl text-on-surface">Entrada registrada</h2>
          <p className="font-body text-on-surface-variant mt-1">La entrada de seguimiento fue guardada exitosamente.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => { setForm({ codigoEstudiante: '', tipo: '', descripcion: '' }); setSuccess(false); }}
            className="px-5 py-2.5 bg-surface-container text-on-surface rounded-xl font-label text-sm font-semibold hover:bg-surface-container-high transition-colors"
          >
            Nueva entrada
          </button>
          <button
            onClick={() => navigate('/seguimiento')}
            className="px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label text-sm font-semibold hover:bg-primary/90 transition-colors"
          >
            Ver historial
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate('/seguimiento')}
          className="flex items-center gap-1.5 font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors mb-4"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Volver a la bitácora
        </button>
        <h1 className="font-headline font-extrabold text-3xl text-on-surface">Nueva Entrada de Seguimiento</h1>
        <p className="font-body text-on-surface-variant mt-1">Registra una intervención o actividad de seguimiento con el estudiante</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-surface-container-lowest rounded-2xl shadow-card p-6 space-y-5">
        {/* Código estudiante */}
        <div>
          <label htmlFor="codigoEstudiante" className="block font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide mb-2">
            Código del estudiante *
          </label>
          <input
            id="codigoEstudiante"
            name="codigoEstudiante"
            type="text"
            value={form.codigoEstudiante}
            onChange={handleChange}
            placeholder="Ej: 1234567"
            className="w-full px-4 py-3 bg-surface-container-low rounded-xl font-body text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {/* Tipo */}
        <div>
          <label htmlFor="tipo" className="block font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide mb-2">
            Tipo de seguimiento *
          </label>
          <select
            id="tipo"
            name="tipo"
            value={form.tipo}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-surface-container-low rounded-xl font-body text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
          >
            <option value="">Selecciona un tipo…</option>
            {TIPOS_SEGUIMIENTO.map((t) => (
              <option key={t} value={t}>{t.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        {/* Descripción */}
        <div>
          <label htmlFor="descripcion" className="block font-label text-xs font-semibold text-on-surface-variant uppercase tracking-wide mb-2">
            Descripción *
          </label>
          <textarea
            id="descripcion"
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            rows={5}
            placeholder="Describe la intervención, observaciones, compromisos o resultados relevantes…"
            className="w-full px-4 py-3 bg-surface-container-low rounded-xl font-body text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
          <p className="font-body text-xs text-on-surface-variant mt-1 text-right">
            {form.descripcion.length} caracteres
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 bg-error-container rounded-xl text-on-error-container">
            <span className="material-symbols-outlined text-base">error</span>
            <p className="font-body text-sm">{error}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/seguimiento')}
            className="flex-1 px-5 py-3 bg-surface-container text-on-surface rounded-xl font-label text-sm font-semibold hover:bg-surface-container-high transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-primary text-on-primary rounded-xl font-label text-sm font-semibold hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <div className="w-4 h-4 rounded-full border-2 border-on-primary/30 border-t-on-primary animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-base">save</span>
            )}
            {loading ? 'Guardando…' : 'Guardar entrada'}
          </button>
        </div>
      </form>
    </div>
  );
}
