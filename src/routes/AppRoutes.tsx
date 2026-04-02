import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import PrivateRoute from './PrivateRoute';
import RootLayout from '../layouts/RootLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuthStore } from '../store/authStore';
import { LoadingState } from '../components/feedback/LoadingState';

const AlertasListPage     = lazy(() => import('../features/alerts/pages/AlertasListPage'));
const AlertaDetallePage   = lazy(() => import('../features/alerts/pages/AlertaDetallePage'));
const SeguimientoFormPage = lazy(() => import('../features/seguimiento/pages/SeguimientoFormPage'));
const MateriasListPage         = lazy(() => import('../features/materias/pages/MateriasListPage'));
const MateriaDetallePage       = lazy(() => import('../features/materias/pages/MateriaDetallePage'));
const EstudianteDetallePage    = lazy(() => import('../features/materias/pages/EstudianteDetallePage'));
const PostularEstudiantePage   = lazy(() => import('../features/materias/pages/PostularEstudiantePage'));
const LoginPage           = lazy(() => import('../features/auth/pages/LoginPage'));

const LoginRoute = () => {
  const token = useAuthStore((state) => state.token);
  return token ? <Navigate to="/" replace /> : <LoginPage />;
};

const HomeRedirect = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  return <Navigate to={rol === 'DOCENTE' ? '/materias' : '/alertas'} replace />;
};

export const AppRoutes = () => (
  <BrowserRouter>
    <Suspense fallback={<LoadingState message="Cargando..." />}>
      <Routes>
        <Route element={<RootLayout />}>

          {/* Rutas públicas */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginRoute />} />
          </Route>

          {/* Rutas privadas */}
          <Route
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<HomeRedirect />} />

            {/* Docente */}
            <Route path="materias">
              <Route index element={<MateriasListPage />} />
              <Route path=":id" element={<MateriaDetallePage />} />
              <Route path=":materiaId/estudiante/:estudianteId"            element={<EstudianteDetallePage />} />
              <Route path=":materiaId/estudiante/:estudianteId/postular"   element={<PostularEstudiantePage />} />
            </Route>

            {/* Admin / compartidas */}
            <Route path="alertas">
              <Route index element={<AlertasListPage />} />
              <Route path=":id" element={<AlertaDetallePage />} />
            </Route>
            <Route path="seguimiento/nuevo" element={<SeguimientoFormPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
