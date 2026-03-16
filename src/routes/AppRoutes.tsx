import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import PrivateRoute from './PrivateRoute';
import MainLayout from '../layouts/MainLayout';
import { useAuthStore } from '../store/authStore';

// Lazy load features
const AlertasListPage = lazy(() => import('../features/alerts/pages/AlertasListPage'));
const AlertaDetallePage = lazy(() => import('../features/alerts/pages/AlertaDetallePage'));
const SeguimientoFormPage = lazy(() => import('../features/seguimiento/pages/SeguimientoFormPage'));
const LoginPage = lazy(() => import('../features/auth/pages/LoginPage'));

const LoginRoute = () => {
  const token = useAuthStore((state) => state.token);

  if (token) {
    return <Navigate to="/alertas" replace />;
  }

  return <LoginPage />;
};

export const AppRoutes = () => (
  <BrowserRouter>
    <Suspense fallback={<div className="flex items-center justify-center h-screen font-semibold text-lg">Cargando...</div>}>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/alertas" replace />} />
          <Route path="alertas">
            <Route index element={<AlertasListPage />} />
            <Route path=":id" element={<AlertaDetallePage />} />
          </Route>
          <Route path="seguimiento/nuevo" element={<SeguimientoFormPage />} />
        </Route>

        {/* Fallback para rutas no encontradas */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
