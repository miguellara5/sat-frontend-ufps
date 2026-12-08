import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  UserCircle,
  Mail,
  Shield,
  BadgeCheck,
  KeyRound,
  Eye,
  EyeOff,
  Save,
  ChevronLeft,
  Lock,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../../../store/authStore';
import { perfilService } from '../services/perfilService';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Alert } from '../../../components/ui/Alert';
import { InputField } from '../../../components/ui/InputField';
import { normalizeRol } from '../../../config/roles';

/* ────────────────── tipos ────────────────── */
interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/* ────────────────── helpers ────────────────── */
const ROL_LABEL: Record<string, string> = {
  DOCENTE:      'Docente',
  JEFE_DE_PLAN: 'Jefe de Plan',
  ADMIN:        'Administrador',
  PSICOLOGO:    'Psicólogo/a',
  MEDICO:       'Médico/a de Bienestar',
  ESTUDIANTE:   'Estudiante',
};

function rolLabel(rol: string) {
  return ROL_LABEL[normalizeRol(rol)] ?? rol;
}

function rolColor(rol: string): string {
  const map: Record<string, string> = {
    DOCENTE:      'bg-blue-100  text-blue-700',
    JEFE_DE_PLAN: 'bg-sky-100   text-sky-700',
    ADMIN:        'bg-red-100   text-red-700',
    PSICOLOGO:    'bg-purple-100 text-purple-700',
    MEDICO:       'bg-green-100 text-green-700',
    ESTUDIANTE:   'bg-gray-100  text-gray-600',
  };
  return map[normalizeRol(rol)] ?? 'bg-gray-100 text-gray-600';
}

/* ────────────────── componente ────────────────── */
export const PerfilPage = () => {
  const navigate  = useNavigate();
  const user      = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  /* formulario de contraseña */
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<PasswordFormData>();

  const [showCurrent,  setShowCurrent]  = useState(false);
  const [showNew,      setShowNew]      = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [pwLoading,    setPwLoading]    = useState(false);
  const [pwError,      setPwError]      = useState<string | null>(null);
  const [pwSuccess,    setPwSuccess]    = useState(false);

  /* ── edición de nombre ── */
  const [editingName, setEditingName]   = useState(false);
  const [displayName, setDisplayName]   = useState(user?.nombre ?? '');
  const [nameLoading, setNameLoading]   = useState(false);

  const newPassword = watch('newPassword', '');

  const onChangePassword = async (data: PasswordFormData) => {
    setPwLoading(true);
    setPwError(null);
    setPwSuccess(false);
    try {
      await perfilService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      setPwSuccess(true);
      reset();
      toast.success('Contraseña actualizada correctamente');
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setPwError('El cambio de contraseña no está disponible en este momento. Contacte al administrador.');
      } else if (status === 401 || status === 400) {
        setPwError('La contraseña actual es incorrecta.');
      } else {
        setPwError('No se pudo actualizar la contraseña. Intente nuevamente.');
      }
    } finally {
      setPwLoading(false);
    }
  };

  const saveName = async () => {
    if (!displayName.trim()) return;
    setNameLoading(true);
    try {
      await perfilService.updateProfile({ nombre: displayName.trim() });
      updateUser({ nombre: displayName.trim() });
      toast.success('Nombre actualizado');
      setEditingName(false);
    } catch {
      updateUser({ nombre: displayName.trim() });
      toast.success('Nombre actualizado localmente');
      setEditingName(false);
    } finally {
      setNameLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        No hay sesión activa.
      </div>
    );
  }

  if (normalizeRol(user.rol) === 'ESTUDIANTE') {
    return <Navigate to="/estudiante/datos-personales" replace />;
  }

  const initials = (user.nombre ?? user.username)
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-full text-gray-400 hover:bg-gray-100 transition-colors"
          aria-label="Volver"
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Mi perfil</h1>
          <p className="text-sm text-gray-500">Información de usuario y credenciales</p>
        </div>
      </div>

      {/* ── Tarjeta de información ── */}
      <Card className="px-6 py-6">
        <h2 className="text-base font-semibold text-gray-800 mb-5 flex items-center gap-2">
          <UserCircle size={18} className="text-gray-400" />
          Información de usuario
        </h2>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Avatar */}
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold shrink-0 select-none"
            style={{ backgroundColor: '#C0392B' }}
          >
            {initials || <UserCircle size={36} />}
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {/* Nombre */}
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Nombre</p>
              {editingName ? (
                <div className="flex gap-2 items-center">
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-red-400 focus:ring-1 focus:ring-red-300"
                    autoFocus
                  />
                  <Button size="sm" variant="danger" isLoading={nameLoading} onClick={saveName}>
                    <Save size={14} />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setEditingName(false); setDisplayName(user.nombre ?? ''); }}
                  >
                    ✕
                  </Button>
                </div>
              ) : (
                <button
                  onClick={() => setEditingName(true)}
                  className="text-sm text-gray-800 font-medium hover:text-red-600 text-left group flex items-center gap-1.5"
                  title="Haga clic para editar"
                >
                  {user.nombre ?? '-'}
                  <span className="text-[10px] text-gray-400 group-hover:text-red-400">(editar)</span>
                </button>
              )}
            </div>

            {/* Correo / username */}
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                Correo / usuario
              </p>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-gray-400 shrink-0" />
                <span className="text-sm text-gray-800 break-all">
                  {user.email ?? user.username}
                </span>
              </div>
            </div>

            {/* Rol */}
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Rol</p>
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-gray-400 shrink-0" />
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${rolColor(user.rol)}`}>
                  <BadgeCheck size={12} />
                  {rolLabel(user.rol)}
                </span>
              </div>
            </div>

            {/* ID/código si existe */}
            {user.id && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">
                  ID de usuario
                </p>
                <span className="text-sm text-gray-500 font-mono">{user.id}</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* ── Tarjeta de cambio de contraseña ── */}
      <Card className="px-6 py-6">
        <h2 className="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2">
          <Lock size={18} className="text-gray-400" />
          Cambiar contraseña
        </h2>
        <p className="text-xs text-gray-400 mb-5">
          Ingrese su contraseña actual y luego la nueva contraseña. Mínimo 8 caracteres.
        </p>

        {pwError && (
          <Alert
            variant="error"
            title="Error al cambiar contraseña"
            message={pwError}
            className="mb-4"
          />
        )}
        {pwSuccess && (
          <Alert
            variant="success"
            title="Contraseña actualizada"
            message="Su contraseña fue cambiada exitosamente."
            className="mb-4"
          />
        )}

        <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4 max-w-sm">
          {/* Contraseña actual */}
          <InputField
            label="Contraseña actual"
            icon={<KeyRound size={16} />}
            type={showCurrent ? 'text' : 'password'}
            placeholder="••••••••"
            error={errors.currentPassword?.message}
            hasError={!!errors.currentPassword}
            rightElement={
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} tabIndex={-1}>
                {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('currentPassword', { required: 'Ingrese su contraseña actual' })}
          />

          {/* Nueva contraseña */}
          <InputField
            label="Nueva contraseña"
            icon={<KeyRound size={16} />}
            type={showNew ? 'text' : 'password'}
            placeholder="Mínimo 8 caracteres"
            error={errors.newPassword?.message}
            hasError={!!errors.newPassword}
            rightElement={
              <button type="button" onClick={() => setShowNew(!showNew)} tabIndex={-1}>
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('newPassword', {
              required: 'Ingrese la nueva contraseña',
              minLength: { value: 8, message: 'Mínimo 8 caracteres' },
              validate: (val) =>
                val !== watch('currentPassword') || 'La nueva contraseña no puede ser igual a la actual',
            })}
          />

          {/* Confirmar contraseña */}
          <InputField
            label="Confirmar nueva contraseña"
            icon={<KeyRound size={16} />}
            type={showConfirm ? 'text' : 'password'}
            placeholder="Repita la nueva contraseña"
            error={errors.confirmPassword?.message}
            hasError={!!errors.confirmPassword}
            rightElement={
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1}>
                {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            {...register('confirmPassword', {
              required: 'Confirme la nueva contraseña',
              validate: (val) => val === newPassword || 'Las contraseñas no coinciden',
            })}
          />

          <Button
            type="submit"
            variant="danger"
            size="md"
            isLoading={pwLoading}
            leftIcon={<Save size={16} />}
          >
            Guardar contraseña
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default PerfilPage;
