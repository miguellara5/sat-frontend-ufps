import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import PrivateRoute from './PrivateRoute';
import MainLayout from '../layouts/MainLayout';
import { useAuthStore } from '../store/authStore';

// Auth
const LoginAdminPage      = lazy(() => import('../features/auth/pages/LoginAdminPage'));
const LoginEstudiantePage = lazy(() => import('../features/auth/pages/LoginEstudiantePage'));
const GoogleCallbackPage  = lazy(() => import('../features/auth/pages/GoogleCallbackPage'));

// Dashboard
const DashboardPage = lazy(() => import('../features/dashboard/pages/DashboardPage'));

// Estudiantes (admin/bienestar)
const StudentsListPage   = lazy(() => import('../features/students/pages/StudentsListPage'));
const StudentProfilePage = lazy(() => import('../features/students/pages/StudentProfilePage'));

// Seguimiento / Bitácora
const FollowupListPage = lazy(() => import('../features/seguimiento/pages/FollowupListPage'));
const FollowupFormPage = lazy(() => import('../features/seguimiento/pages/FollowupFormPage'));

// Alertas
const AlertasListPage   = lazy(() => import('../features/alerts/pages/AlertasListPage'));
const AlertaDetallePage = lazy(() => import('../features/alerts/pages/AlertaDetallePage'));

// Perfil
const PerfilPage = lazy(() => import('../features/perfil/pages/PerfilPage'));

// ── DOCENTE (legado): Materias ─────────────────────────────────────────────────
const MateriasListPage       = lazy(() => import('../features/materias/pages/MateriasListPage'));
const MateriaDetallePage     = lazy(() => import('../features/materias/pages/MateriaDetallePage'));
const EstudianteDetallePage  = lazy(() => import('../features/materias/pages/EstudianteDetallePage'));
const PostularEstudiantePage = lazy(() => import('../features/materias/pages/PostularEstudiantePage'));

// ── DOCENTE (feature/docente) ──────────────────────────────────────────────────
const DocenteMateriasPage          = lazy(() => import('../features/docente/pages/DocenteMateriasPage'));
const DocenteMateriaDetallePage    = lazy(() => import('../features/docente/pages/DocenteMateriaDetallePage'));
const DocenteEstudianteDetallePage = lazy(() => import('../features/docente/pages/DocenteEstudianteDetallePage'));
const DocentePostularEstudiantePage = lazy(() => import('../features/docente/pages/DocentePostularEstudiantePage'));

// ── DIRECTOR / COORDINADOR ────────────────────────────────────────────────────
const DirectorDashboardPage         = lazy(() => import('../features/director/pages/DirectorDashboardPage'));
const DirectorReportesPage          = lazy(() => import('../features/director/pages/DirectorReportesPage'));
const DirectorMateriasListPage      = lazy(() => import('../features/director/pages/DirectorMateriasListPage'));
const DirectorMateriaDetallePage    = lazy(() => import('../features/director/pages/DirectorMateriaDetallePage'));
const DirectorEstudianteDetallePage = lazy(() => import('../features/director/pages/DirectorEstudianteDetallePage'));
const DirectorPostularEstudiantePage = lazy(() => import('../features/director/pages/DirectorPostularEstudiantePage'));
const PostulacionesListPage         = lazy(() => import('../features/director/pages/PostulacionesListPage'));
const PostulacionDetallePage        = lazy(() => import('../features/director/pages/PostulacionDetallePage'));

// ── ESTUDIANTE ────────────────────────────────────────────────────────────────
const MisAlertasPage = lazy(() => import('../features/estudiante/pages/MisAlertasPage'));
const MisCursosPage  = lazy(() => import('../features/estudiante/pages/MisCursosPage'));

const Loading = () => (
  <div className="flex items-center justify-center h-screen font-body text-on-surface-variant">
    <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
  </div>
);

const RedirectIfAuthenticated = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  return token ? <Navigate to="/dashboard" replace /> : <>{children}</>;
};

const DIRECTOR_ROLES = ['ADMIN', 'VICERRECTOR', 'COORDINADOR'] as const;
const BIENESTAR_ROLES = ['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR'] as const;

export const AppRoutes = () => (
  <BrowserRouter>
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login"           element={<RedirectIfAuthenticated><LoginAdminPage /></RedirectIfAuthenticated>} />
        <Route path="/login/admin"     element={<RedirectIfAuthenticated><LoginAdminPage /></RedirectIfAuthenticated>} />
        <Route path="/login/estudiante" element={<RedirectIfAuthenticated><LoginEstudiantePage /></RedirectIfAuthenticated>} />
        <Route path="/login/estudiante/google-callback" element={<GoogleCallbackPage />} />

        {/* Rutas protegidas */}
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard – todos los roles autenticados */}
          <Route path="dashboard" element={<DashboardPage />} />

          {/* Perfil – todos */}
          <Route path="perfil" element={<PerfilPage />} />

          {/* Alertas globales – bienestar + admin */}
          <Route path="alertas" element={
            <PrivateRoute allowedRoles={[...BIENESTAR_ROLES]}>
              <AlertasListPage />
            </PrivateRoute>
          } />
          <Route path="alertas/:id" element={
            <PrivateRoute allowedRoles={[...BIENESTAR_ROLES]}>
              <AlertaDetallePage />
            </PrivateRoute>
          } />

          {/* Estudiantes – bienestar + docente + admin */}
          <Route path="estudiantes" element={
            <PrivateRoute allowedRoles={['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR', 'DOCENTE']}>
              <StudentsListPage />
            </PrivateRoute>
          } />
          <Route path="estudiantes/:codigo" element={
            <PrivateRoute allowedRoles={['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR', 'DOCENTE']}>
              <StudentProfilePage />
            </PrivateRoute>
          } />

          {/* Seguimiento / Bitácora – bienestar + docente */}
          <Route path="seguimiento" element={
            <PrivateRoute allowedRoles={['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR', 'DOCENTE']}>
              <FollowupListPage />
            </PrivateRoute>
          } />
          <Route path="seguimiento/nuevo" element={
            <PrivateRoute allowedRoles={['ADMIN', 'VICERRECTOR', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR', 'DOCENTE']}>
              <FollowupFormPage />
            </PrivateRoute>
          } />

          {/* ── DOCENTE: Materias (legado /materias) ──────────────────────── */}
          <Route path="materias" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <MateriasListPage />
            </PrivateRoute>
          } />
          {/* materiaKey = {carrera}_{codigoMateria}_{grupo}  ej: 2118_070200_1 */}
          <Route path="materias/:materiaKey" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <MateriaDetallePage />
            </PrivateRoute>
          } />
          <Route path="materias/:materiaId/estudiante/:estudianteId" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <EstudianteDetallePage />
            </PrivateRoute>
          } />
          <Route path="materias/:materiaId/estudiante/:estudianteId/postular" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <PostularEstudiantePage />
            </PrivateRoute>
          } />

          {/* ── DOCENTE: Materias (nuevo feature/docente) ─────────────────── */}
          <Route path="docente/materias" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <DocenteMateriasPage />
            </PrivateRoute>
          } />
          <Route path="docente/materias/:materiaKey" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <DocenteMateriaDetallePage />
            </PrivateRoute>
          } />
          <Route path="docente/materias/:materiaKey/estudiante/:estudianteId" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <DocenteEstudianteDetallePage />
            </PrivateRoute>
          } />
          <Route path="docente/materias/:materiaKey/estudiante/:estudianteId/postular" element={
            <PrivateRoute allowedRoles={['DOCENTE']}>
              <DocentePostularEstudiantePage />
            </PrivateRoute>
          } />

          {/* ── DIRECTOR / COORDINADOR ───────────────────────────────────── */}
          <Route path="director" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <DirectorDashboardPage />
            </PrivateRoute>
          } />
          <Route path="director/reportes" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <DirectorReportesPage />
            </PrivateRoute>
          } />
          <Route path="director/materias" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <DirectorMateriasListPage />
            </PrivateRoute>
          } />
          <Route path="director/materias/:materiaKey" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <DirectorMateriaDetallePage />
            </PrivateRoute>
          } />
          <Route path="director/materias/:materiaId/estudiante/:estudianteId" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <DirectorEstudianteDetallePage />
            </PrivateRoute>
          } />
          <Route path="director/materias/:materiaId/estudiante/:estudianteId/postular" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <DirectorPostularEstudiantePage />
            </PrivateRoute>
          } />
          <Route path="director/postulaciones" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <PostulacionesListPage />
            </PrivateRoute>
          } />
          <Route path="director/postulaciones/:id" element={
            <PrivateRoute allowedRoles={[...DIRECTOR_ROLES]}>
              <PostulacionDetallePage />
            </PrivateRoute>
          } />

          {/* ── ESTUDIANTE ───────────────────────────────────────────────── */}
          <Route path="mis-alertas" element={
            <PrivateRoute allowedRoles={['ESTUDIANTE']}>
              <MisAlertasPage />
            </PrivateRoute>
          } />
          <Route path="mis-cursos" element={
            <PrivateRoute allowedRoles={['ESTUDIANTE']}>
              <MisCursosPage />
            </PrivateRoute>
          } />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
