import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { toast } from 'react-hot-toast';

export default function LoginAdminPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password) {
      setError('Completa todos los campos.');
      return;
    }
    setLoading(true);
    try {
      await authService.login(form.username.trim(), form.password);
      toast.success('¡Bienvenido al sistema SAT!');
      navigate('/dashboard');
    } catch {
      setError('Credenciales incorrectas. Verifica e intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-geometric-circles font-body text-on-surface min-h-screen flex flex-col">
      <main className="flex-grow flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-surface-container opacity-40 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-surface-container-highest opacity-30 blur-3xl pointer-events-none" />

        <div className="w-full max-w-md z-10">
          {/* Logo + Title */}
          <div className="flex flex-col items-center mb-10">
            <div className="bg-surface-container-lowest p-6 rounded-full mb-6 shadow-card">
              <div className="w-20 h-20 gradient-primary rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-4xl">school</span>
              </div>
            </div>
            <h1 className="font-headline font-extrabold text-2xl text-primary tracking-tight text-center">
              Sistema de Alertas Tempranas (SAT)
            </h1>
            <p className="font-body text-on-surface-variant font-medium mt-2 text-center">
              Administradores (Vicerrector, Psicólogo, Médico)
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-surface-container-lowest rounded-xl p-10 shadow-ambient">
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              {/* Username */}
              <div className="space-y-2">
                <label className="font-body text-sm font-semibold text-on-surface-variant uppercase tracking-wide">
                  Usuario institucional
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">person</span>
                  <input
                    type="text"
                    autoComplete="username"
                    placeholder="ej. vicerrector@ufps.edu.co"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full bg-surface-container-low rounded-lg pl-10 pr-4 py-3 font-body text-sm text-on-surface placeholder-on-surface-variant/50 outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/40 transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="font-body text-sm font-semibold text-on-surface-variant uppercase tracking-wide">
                  Contraseña
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">lock</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Tu contraseña"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-surface-container-low rounded-lg pl-10 pr-12 py-3 font-body text-sm text-on-surface placeholder-on-surface-variant/50 outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/40 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2 bg-error-container rounded-lg px-4 py-3">
                  <span className="material-symbols-outlined text-on-error-container text-lg mt-0.5">error</span>
                  <p className="font-body text-sm text-on-error-container">{error}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full gradient-primary text-white font-body font-semibold text-sm py-3.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">login</span>
                    Iniciar sesión
                  </>
                )}
              </button>
            </form>

            {/* Link a login estudiante */}
            <div className="mt-6 text-center">
              <p className="font-body text-sm text-on-surface-variant">
                ¿Eres estudiante o docente?{' '}
                <Link to="/login/estudiante" className="font-semibold text-tertiary hover:underline">
                  Ingresa aquí
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
