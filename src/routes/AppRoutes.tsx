import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import PrivateRoute from './PrivateRoute';
import MainLayout from '../layouts/MainLayout';
import { useAuthStore } from '../store/authStore';

const LoginAdminPage      = lazy(() => import('../features/auth/pages/LoginAdminPage'));
const LoginEstudiantePage = lazy(() => import('../features/auth/pages/LoginEstudiantePage'));
const DashboardPage       = lazy(() => import('../features/dashboard/pages/DashboardPage'));
const StudentsListPage    = lazy(() => import('../features/students/pages/StudentsListPage'));
const StudentProfilePage  = lazy(() => import('../features/students/pages/StudentProfilePage'));
const FollowupListPage    = lazy(() => import('../features/seguimiento/pages/FollowupListPage'));
const FollowupFormPage    = lazy(() => import('../features/seguimiento/pages/FollowupFormPage'));
const AlertasListPage     = lazy(() => import('../features/alerts/pages/AlertasListPage'));
const AlertaDetallePage   = lazy(() => import('../features/alerts/pages/AlertaDetallePage'));

const Loading = () => (
  <div className="flex items-center justify-center h-screen font-body text-on-surface-variant">
    <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
  </div>
);

const RedirectIfAuthenticated = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  return token ? <Navigate to="/dashboard" replace /> : <>{children}</>;
};

export const AppRoutes = () => (
  <BrowserRouter>
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<RedirectIfAuthenticated><LoginAdminPage /></RedirectIfAuthenticated>} />
        <Route path="/login/admin" element={<RedirectIfAuthenticated><LoginAdminPage /></RedirectIfAuthenticated>} />
        <Route path="/login/estudiante" element={<RedirectIfAuthenticated><LoginEstudiantePage /></RedirectIfAuthenticated>} />

        {/* Rutas protegidas */}
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Dashboard */}
          <Route path="dashboard" element={<DashboardPage />} />

          {/* Estudiantes */}
          <Route path="estudiantes" element={<StudentsListPage />} />
          <Route path="estudiantes/:codigo" element={<StudentProfilePage />} />

          {/* Seguimiento — solo roles con acceso */}
          <Route
            path="seguimiento"
            element={
              <PrivateRoute allowedRoles={['ADMIN', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR']}>
                <FollowupListPage />
              </PrivateRoute>
            }
          />
          <Route
            path="seguimiento/nuevo"
            element={
              <PrivateRoute allowedRoles={['ADMIN', 'PSICOLOGO', 'MEDICO', 'TUTOR', 'COORDINADOR']}>
                <FollowupFormPage />
              </PrivateRoute>
            }
          />

          {/* Alertas (lista detallada) */}
          <Route path="alertas">
            <Route index element={<AlertasListPage />} />
            <Route path=":id" element={<AlertaDetallePage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
