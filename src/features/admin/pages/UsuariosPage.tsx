import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Users, Plus, Search, ShieldCheck, ShieldOff,
  Key, Trash2, ChevronDown, X, Check,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminService, type AdminUser, type CrearUsuarioPayload } from '../services/adminService';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Pagination } from '../../../components/ui/Pagination';
import { Spinner } from '../../../components/ui/Spinner';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';

const PAGE_SIZE = 10;

// ── Helpers ───────────────────────────────────────────────────────────────────

const ROL_COLOR: Record<string, string> = {
  JEFE_DE_PLAN: 'bg-sky-100    text-sky-700',
  DOCENTE:      'bg-amber-100  text-amber-700',
  PSICOLOGO:    'bg-teal-100   text-teal-700',
  MEDICO:       'bg-green-100  text-green-700',
  ESTUDIANTE:   'bg-gray-100   text-gray-600',
  VICERRECTOR:  'bg-purple-100 text-purple-700',
};

const ROLES_DEFAULT = ['DOCENTE', 'JEFE_DE_PLAN', 'PSICOLOGO', 'MEDICO', 'ESTUDIANTE', 'VICERRECTOR'];

function RoleChip({ rol }: { rol: string }) {
  return (
    <span className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-full ${ROL_COLOR[rol] ?? 'bg-gray-100 text-gray-700'}`}>
      {rol}
    </span>
  );
}

// ── Selector múltiple de roles (una persona puede tener varios) ───────────────

interface RolesMultiSelectProps {
  allRoles: string[];
  selected: string[];
  onChange: (roles: string[]) => void;
  compact?: boolean;
}

function RolesMultiSelect({ allRoles, selected, onChange, compact }: RolesMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const toggle = (rol: string) => {
    const next = selected.includes(rol)
      ? selected.filter((r) => r !== rol)
      : [...selected, rol];
    onChange(next);
  };

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={compact
          ? 'flex flex-wrap items-center gap-1 pl-1 pr-6 py-1 rounded-full border border-transparent hover:border-gray-200 cursor-pointer text-left relative min-w-[90px]'
          : 'w-full flex flex-wrap items-center gap-1.5 min-h-[42px] border border-gray-200 rounded-xl px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 bg-white text-left relative'}
      >
        {selected.length === 0 && (
          <span className="text-xs text-gray-400">Selecciona roles…</span>
        )}
        {selected.map((r) => <RoleChip key={r} rol={r} />)}
        <ChevronDown size={compact ? 11 : 14} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-56 bg-white rounded-xl border border-gray-200 shadow-lg py-1 max-h-64 overflow-auto">
          {allRoles.map((r) => {
            const checked = selected.includes(r);
            return (
              <button
                type="button"
                key={r}
                onClick={() => toggle(r)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 text-left"
              >
                <span className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${checked ? 'bg-red-600 border-red-600' : 'border-gray-300'}`}>
                  {checked && <Check size={11} className="text-white" />}
                </span>
                {r}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Formulario de creación ────────────────────────────────────────────────────

interface CrearFormProps {
  roles: string[];
  onCreado: (u: AdminUser) => void;
  onCancelar: () => void;
}

function CrearUsuarioForm({ roles, onCreado, onCancelar }: CrearFormProps) {
  const [form, setForm] = useState<CrearUsuarioPayload>({
    nombre: '', apellido: '', correo: '', password: '', roles: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handle = (k: 'nombre' | 'apellido' | 'correo' | 'password' | 'codigoSia' | 'carrera', v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const esEstudiante = form.roles.includes('ESTUDIANTE');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.roles.length === 0) { setError('Selecciona al menos un rol.'); return; }
    if (esEstudiante && !form.codigoSia?.trim()) { setError('El código SIA es obligatorio para el rol Estudiante.'); return; }
    setLoading(true);
    setError('');
    try {
      const created = await adminService.crearUsuario(form);
      onCreado(created);
    } catch {
      setError('No se pudo crear el usuario. Verifica que el correo no esté registrado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-lg text-gray-800">Nuevo usuario</h2>
          <button onClick={onCancelar} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={submit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</span>
              <input required value={form.nombre}
                onChange={(e) => handle('nombre', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Apellido</span>
              <input required value={form.apellido}
                onChange={(e) => handle('apellido', e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Correo institucional</span>
            <input required type="email" value={form.correo}
              onChange={(e) => handle('correo', e.target.value)}
              placeholder="usuario@ufps.edu.co"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Contraseña inicial</span>
            <input required type="password" value={form.password} minLength={8}
              onChange={(e) => handle('password', e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Roles <span className="normal-case text-gray-400">(puede tener más de uno, ej. Docente y Estudiante)</span>
            </span>
            <RolesMultiSelect
              allRoles={roles}
              selected={form.roles}
              onChange={(next) => setForm((prev) => ({ ...prev, roles: next }))}
            />
          </label>

          {esEstudiante && (
            <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-xl p-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Código SIA</span>
                <input required value={form.codigoSia ?? ''}
                  onChange={(e) => handle('codigoSia', e.target.value)}
                  placeholder="1066000001"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 bg-white" />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Carrera</span>
                <input value={form.carrera ?? ''}
                  onChange={(e) => handle('carrera', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 bg-white" />
              </label>
            </div>
          )}

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onCancelar}
              className="px-4 py-2 rounded-xl text-sm text-gray-600 border border-gray-200 hover:bg-gray-50">
              Cancelar
            </button>
            <button type="submit" disabled={loading}
              className="px-5 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50"
              style={{ backgroundColor: '#C0392B' }}>
              {loading ? 'Creando...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Modal cambiar contraseña ──────────────────────────────────────────────────

interface CambiarPassModalProps {
  userId: string;
  correo: string;
  onDone: () => void;
  onCancelar: () => void;
}

function CambiarPassModal({ userId, correo, onDone, onCancelar }: CambiarPassModalProps) {
  const [pass, setPass]   = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pass.length < 8) { setError('Mínimo 8 caracteres'); return; }
    setLoading(true);
    try {
      await adminService.cambiarPassword(userId, pass);
      onDone();
    } catch {
      setError('No se pudo cambiar la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-base text-gray-800">Cambiar contraseña</h2>
          <button onClick={onCancelar} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="px-6 py-5 space-y-3">
          <p className="text-sm text-gray-500">{correo}</p>
          <input required type="password" value={pass} minLength={8}
            onChange={(e) => setPass(e.target.value)}
            placeholder="Nueva contraseña (mín. 8 caracteres)"
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onCancelar}
              className="px-4 py-2 rounded-xl text-sm text-gray-600 border border-gray-200 hover:bg-gray-50">
              Cancelar
            </button>
            <button type="submit" disabled={loading}
              className="px-4 py-2 rounded-xl text-sm text-white font-semibold disabled:opacity-50"
              style={{ backgroundColor: '#C0392B' }}>
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────

export default function UsuariosPage() {
  const [usuarios,  setUsuarios]  = useState<AdminUser[]>([]);
  const [roles,     setRoles]     = useState<string[]>(ROLES_DEFAULT);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [search,    setSearch]    = useState('');
  const [filtroRol, setFiltroRol] = useState('');
  const [showForm,  setShowForm]  = useState(false);
  const [passModal, setPassModal] = useState<{ id: string; correo: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; correo: string } | null>(null);
  const [deleting,  setDeleting]  = useState(false);
  const [page,      setPage]      = useState(1);
  const [prevFiltroKey, setPrevFiltroKey] = useState(`${search}|${filtroRol}`);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([
      adminService.listarUsuarios(),
      adminService.listarRoles().catch(() => ROLES_DEFAULT),
    ])
      .then(([users, r]) => { setUsuarios(users); setRoles(r); })
      .catch(() => setError('No se pudieron cargar los usuarios. Verifica que el servicio esté activo.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const handleToggle = async (id: string) => {
    try {
      await adminService.toggleEstado(id);
      setUsuarios((prev) => prev.map((u) =>
        u.id === id ? { ...u, estado: !u.estado } : u));
      toast.success('Estado actualizado.');
    } catch { toast.error('Error al cambiar el estado.'); }
  };

  const handleRolesChange = async (id: string, nuevosRoles: string[]) => {
    if (nuevosRoles.length === 0) { toast.error('Debe tener al menos un rol.'); return; }
    try {
      await adminService.cambiarRoles(id, nuevosRoles);
      setUsuarios((prev) => prev.map((u) =>
        u.id === id ? { ...u, roles: nuevosRoles } : u));
      toast.success('Roles actualizados.');
    } catch { toast.error('Error al cambiar los roles.'); }
  };

  const handleEliminar = (id: string, correo: string) => {
    setConfirmDelete({ id, correo });
  };

  const confirmarEliminar = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await adminService.eliminarUsuario(confirmDelete.id);
      setUsuarios((prev) => prev.filter((u) => u.id !== confirmDelete.id));
      toast.success('Usuario eliminado.');
      setConfirmDelete(null);
    } catch { toast.error('Error al eliminar el usuario.'); }
    finally { setDeleting(false); }
  };

  const debouncedSearch = useDebouncedValue(search, 250);

  const filtrado = useMemo(() => usuarios.filter((u) => {
    const q = debouncedSearch.toLowerCase();
    const matchSearch = !q ||
      u.nombre.toLowerCase().includes(q) ||
      u.apellido.toLowerCase().includes(q) ||
      u.correo.toLowerCase().includes(q);
    const matchRol = !filtroRol || u.roles.includes(filtroRol);
    return matchSearch && matchRol;
  }), [usuarios, debouncedSearch, filtroRol]);

  const filtroKey = `${search}|${filtroRol}`;
  if (filtroKey !== prevFiltroKey) {
    setPrevFiltroKey(filtroKey);
    if (page !== 1) setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtrado.length / PAGE_SIZE));
  const paginaSegura = Math.min(page, totalPages);
  const paginado = filtrado.slice((paginaSegura - 1) * PAGE_SIZE, paginaSegura * PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Modales */}
      {showForm && (
        <CrearUsuarioForm
          roles={roles}
          onCreado={(u) => { setUsuarios((prev) => [u, ...prev]); setShowForm(false); toast.success('Usuario creado correctamente.'); }}
          onCancelar={() => setShowForm(false)}
        />
      )}
      {passModal && (
        <CambiarPassModal
          userId={passModal.id}
          correo={passModal.correo}
          onDone={() => { setPassModal(null); toast.success('Contraseña actualizada.'); }}
          onCancelar={() => setPassModal(null)}
        />
      )}
      <ConfirmModal
        open={!!confirmDelete}
        title="Eliminar usuario"
        message={<>¿Eliminar al usuario <strong>{confirmDelete?.correo}</strong>? Esta acción no se puede deshacer.</>}
        confirmLabel="Eliminar"
        danger
        loading={deleting}
        onConfirm={confirmarEliminar}
        onCancel={() => setConfirmDelete(null)}
      />

      <RolePageHeader
        title="Gestión de usuarios"
        subtitle={`Administra los usuarios del sistema SAT - ${usuarios.length} registrados`}
        actions={
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#C0392B' }}
          >
            <Plus size={16} />
            Nuevo usuario
          </button>
        }
      />

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, apellido o correo..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-200 bg-white"
          />
        </div>
        <div className="relative">
          <select
            value={filtroRol}
            onChange={(e) => setFiltroRol(e.target.value)}
            className="appearance-none border border-gray-200 rounded-xl px-4 py-2 pr-8 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-200">
            <option value="">Todos los roles</option>
            {roles.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading && (
          <div className="flex justify-center py-16">
            <Spinner size={40} />
          </div>
        )}

        {!loading && error && (
          <div className="px-6 py-10 text-center">
            <p className="text-red-600 text-sm">{error}</p>
            <button onClick={load} className="mt-3 text-xs text-gray-500 underline">Reintentar</button>
          </div>
        )}

        {!loading && !error && filtrado.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
            <Users size={40} className="opacity-20" />
            <p className="text-sm">
              {search || filtroRol ? 'Sin resultados para los filtros aplicados.' : 'No hay usuarios registrados.'}
            </p>
          </div>
        )}

        {!loading && !error && filtrado.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Usuario</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Correo</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Roles</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginado.map((u, idx) => (
                  <tr key={u.id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-gray-100/60 transition-colors border-b border-gray-50 last:border-0`}>
                    {/* Nombre */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
                          style={{ backgroundColor: '#C0392B' }}>
                          {(u.nombre?.[0] ?? u.correo[0]).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {u.nombre && u.apellido ? `${u.nombre} ${u.apellido}` : u.correo.split('@')[0]}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Correo */}
                    <td className="px-5 py-3.5 text-sm text-gray-600">{u.correo}</td>

                    {/* Roles editables (varios a la vez) */}
                    <td className="px-5 py-3.5">
                      <RolesMultiSelect
                        allRoles={roles}
                        selected={u.roles}
                        onChange={(next) => handleRolesChange(u.id, next)}
                        compact
                      />
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${u.estado ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${u.estado ? 'bg-green-500' : 'bg-red-500'}`} />
                        {u.estado ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleToggle(u.id)}
                          title={u.estado ? 'Desactivar usuario' : 'Activar usuario'}
                          aria-label={u.estado ? 'Desactivar usuario' : 'Activar usuario'}
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                          {u.estado ? <ShieldOff size={16} /> : <ShieldCheck size={16} />}
                        </button>
                        <button
                          onClick={() => setPassModal({ id: u.id, correo: u.correo })}
                          title="Cambiar contraseña"
                          aria-label="Cambiar contraseña"
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                          <Key size={16} />
                        </button>
                        <button
                          onClick={() => handleEliminar(u.id, u.correo)}
                          title="Eliminar usuario"
                          aria-label="Eliminar usuario"
                          className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filtrado.length > 0 && (
          <Pagination
            page={paginaSegura}
            totalItems={filtrado.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
