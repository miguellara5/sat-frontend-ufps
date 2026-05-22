import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';
import RootLayout from '../layouts/RootLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuthStore } from '../store/authStore';
import { LoadingState } from '../components/feedback/LoadingState';

const MateriasListPage            = lazy(() => import('../features/materias/pages/MateriasListPage'));
const MateriaDetallePage          = lazy(() => import('../features/materias/pages/MateriaDetallePage'));
const EstudianteDetallePage       = lazy(() => import('../features/materias/pages/EstudianteDetallePage'));
const PostularEstudiantePage      = lazy(() => import('../features/materias/pages/PostularEstudiantePage'));
const PerfilAcademicoPage         = lazy(() => import('../features/materias/pages/PerfilAcademicoPage'));
const RiesgosPage                 = lazy(() => import('../features/materias/pages/RiesgosPage'));
const BitacoraPage                = lazy(() => import('../features/seguimiento/pages/BitacoraPage'));
const LoginPage                   = lazy(() => import('../features/auth/pages/LoginPage'));
const PerfilPage                  = lazy(() => import('../features/perfil/pages/PerfilPage'));
const DirectorMateriasListPage    = lazy(() => import('../features/director/pages/DirectorMateriasListPage'));
const DirectorMateriaDetallePage  = lazy(() => import('../features/director/pages/DirectorMateriaDetallePage'));
const DirectorEstudianteDetallePage = lazy(() => import('../features/director/pages/DirectorEstudianteDetallePage'));
const PostulacionesListPage       = lazy(() => import('../features/director/pages/PostulacionesListPage'));
const PostulacionDetallePage               = lazy(() => import('../features/director/pages/PostulacionDetallePage'));
const DirectorPostularEstudiantePage       = lazy(() => import('../features/director/pages/DirectorPostularEstudiantePage'));
const DirectorHomePage                      = lazy(() => import('../features/director/pages/DirectorHomePage'));
const DirectorReportesPage                  = lazy(() => import('../features/director/pages/DirectorReportesPage'));
const DashboardPage                         = lazy(() => import('../features/dashboard/pages/DashboardPage'));
const VicerrectorPostuladosPage             = lazy(() => import('../features/dashboard/pages/VicerrectorPostuladosPage'));
const PsicologoCasosPage                    = lazy(() => import('../features/dashboard/pages/PsicologoCasosPage'));
const PsicologoBitacoraPage                 = lazy(() => import('../features/dashboard/pages/PsicologoBitacoraPage'));
const PsicologoCitasPage                    = lazy(() => import('../features/psicologo/pages/PsicologoCitasPage'));
const PsicologoHistoriaPsicologicaPage      = lazy(() => import('../features/psicologo/pages/PsicologoHistoriaPsicologicaPage'));
const PsicologoHistoriaFamiliarPage         = lazy(() => import('../features/psicologo/pages/PsicologoHistoriaFamiliarPage'));
const MedicoDashboardPage                   = lazy(() => import('../features/medico/pages/MedicoDashboardPage'));
const MedicoCasosPage                       = lazy(() => import('../features/medico/pages/MedicoCasosPage'));
const MedicoBitacoraPage                    = lazy(() => import('../features/medico/pages/MedicoBitacoraPage'));
const MedicoPostuladosPage                  = lazy(() => import('../features/medico/pages/MedicoPostuladosPage'));
const MedicoHistoriaClinicaPage             = lazy(() => import('../features/medico/pages/MedicoHistoriaClinicaPage'));
const GoogleCallbackPage                    = lazy(() => import('../features/auth/pages/GoogleCallbackPage'));
const UsuariosPage                          = lazy(() => import('../features/admin/pages/UsuariosPage'));
const SugerenciasPage                       = lazy(() => import('../features/institucional/pages/SugerenciasPage'));
const ActividadesPage                       = lazy(() => import('../features/institucional/pages/ActividadesPage'));
const CitasPage                             = lazy(() => import('../features/vicerrector/pages/CitasPage'));
const EstudianteDashboardPage               = lazy(() => import('../features/estudiante/pages/EstudianteDashboardPage'));

const LoginRoute = () => {
  const token = useAuthStore((state) => state.token);
  return token ? <Navigate to="/" replace /> : <LoginPage />;
};

const HomeRedirect = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  if (rol === 'DOCENTE' || rol === 'COORDINADOR') return <Navigate to="/materias"         replace />;
  if (rol === 'DIRECTOR')  return <Navigate to="/director/inicio" replace />;
  if (rol === 'VICERRECTOR' || rol === 'PSICOLOGO') return <Navigate to="/dashboard" replace />;
  if (rol === 'MEDICO') return <Navigate to="/medico" replace />;
  if (rol === 'ESTUDIANTE') return <Navigate to="/estudiante" replace />;
  return <Navigate to="/perfil" replace />;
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

          {/* Callback de Google OAuth2 - fuera del layout autenticado */}
          <Route path="/login/estudiante/google-callback" element={<GoogleCallbackPage />} />

          {/* Rutas privadas */}
          <Route
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<HomeRedirect />} />

            {/* ── DOCENTE / COORDINADOR ──────────────────────────────── */}
            <Route element={<RoleRoute roles={['DOCENTE', 'COORDINADOR']} />}>
              <Route path="materias">
                <Route index element={<MateriasListPage />} />
                <Route path=":id" element={<MateriaDetallePage />} />
                <Route path=":materiaId/estudiante/:estudianteId"                        element={<EstudianteDetallePage />} />
                <Route path=":materiaId/estudiante/:estudianteId/postular"              element={<PostularEstudiantePage />} />
                <Route path=":materiaId/estudiante/:estudianteId/perfil-academico"      element={<PerfilAcademicoPage />} />
                <Route path=":materiaId/estudiante/:estudianteId/riesgos"               element={<RiesgosPage />} />
                <Route path=":materiaId/estudiante/:estudianteId/bitacora"              element={<BitacoraPage />} />
              </Route>
            </Route>

            {/* ── DIRECTOR ────────────────────────────────────────────── */}
            <Route element={<RoleRoute roles={['DIRECTOR']} />}>
              <Route path="director/inicio" element={<DirectorHomePage />} />
              <Route path="director/reportes" element={<DirectorReportesPage />} />
              <Route path="director" element={<Navigate to="/director/inicio" replace />} />
              <Route path="director/materias">
                <Route index element={<DirectorMateriasListPage />} />
                <Route path=":id" element={<DirectorMateriaDetallePage />} />
                <Route path=":materiaId/estudiante/:estudianteId"                    element={<DirectorEstudianteDetallePage />} />
                <Route path=":materiaId/estudiante/:estudianteId/postular"          element={<DirectorPostularEstudiantePage />} />
                <Route path=":materiaId/estudiante/:estudianteId/perfil-academico"  element={<PerfilAcademicoPage />} />
                <Route path=":materiaId/estudiante/:estudianteId/riesgos"           element={<RiesgosPage />} />
                <Route path=":materiaId/estudiante/:estudianteId/bitacora"          element={<BitacoraPage />} />
              </Route>
              <Route path="director/postulaciones">
                <Route index element={<PostulacionesListPage />} />
                <Route path=":id" element={<PostulacionDetallePage />} />
              </Route>
            </Route>

            {/* ── VICERRECTOR / PSICOLOGO ────────────────────────────────── */}
            <Route element={<RoleRoute roles={['VICERRECTOR', 'PSICOLOGO']} />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="dashboard/estudiante/:estudianteId"                      element={<EstudianteDetallePage />} />
              <Route path="dashboard/estudiante/:estudianteId/perfil-academico"     element={<PerfilAcademicoPage />} />
              <Route path="dashboard/estudiante/:estudianteId/riesgos"              element={<RiesgosPage />} />
              <Route path="dashboard/estudiante/:estudianteId/bitacora"             element={<BitacoraPage />} />
            </Route>

            {/* ── Postulados: solo VICERRECTOR puede gestionar ───────────────── */}
            <Route element={<RoleRoute roles={['VICERRECTOR']} />}>
              <Route path="postulados" element={<VicerrectorPostuladosPage />} />
            </Route>

            {/* ── VICERRECTOR: reportes, sugerencias y actividades ──────────── */}
            <Route element={<RoleRoute roles={['VICERRECTOR']} />}>
              <Route path="reportes"    element={<DirectorReportesPage />} />
              <Route path="actividades" element={<ActividadesPage />} />              <Route path="citas"       element={<CitasPage />} />            </Route>

            {/* ── Sugerencias: cualquier rol autenticado puede enviar ─────── */}
            <Route path="sugerencias" element={<SugerenciasPage />} />

            {/* ── PSICOLOGO (exclusivo) ───────────────────────────────── */}
            <Route element={<RoleRoute roles={['PSICOLOGO']} />}>
              <Route path="psicologo/citas"                                     element={<PsicologoCitasPage />} />
              <Route path="psicologo/casos"                                     element={<PsicologoCasosPage />} />
              <Route path="psicologo/bitacora/:codigoEstudiante"                element={<PsicologoBitacoraPage />} />
              <Route path="psicologo/historia-psicologica"                      element={<PsicologoHistoriaPsicologicaPage />} />
              <Route path="psicologo/historia-psicologica/:codigoEstudiante"    element={<PsicologoHistoriaPsicologicaPage />} />
              <Route path="psicologo/historia-familiar"                         element={<PsicologoHistoriaFamiliarPage />} />
              <Route path="psicologo/historia-familiar/:codigoEstudiante"       element={<PsicologoHistoriaFamiliarPage />} />
            </Route>

            {/* ── MEDICO (exclusivo) ──────────────────────────────────── */}
            <Route element={<RoleRoute roles={['ESTUDIANTE']} />}>
              <Route path="estudiante" element={<EstudianteDashboardPage />} />
            </Route>

            <Route element={<RoleRoute roles={['MEDICO']} />}>
              <Route path="medico" element={<MedicoDashboardPage />} />
              <Route path="medico/postulados" element={<MedicoPostuladosPage />} />
              <Route path="medico/casos" element={<MedicoCasosPage />} />
              <Route path="medico/bitacora/:codigoEstudiante" element={<MedicoBitacoraPage />} />
              <Route path="medico/historia-clinica" element={<MedicoHistoriaClinicaPage />} />
              <Route path="medico/historia-clinica/:codigoEstudiante" element={<MedicoHistoriaClinicaPage />} />
            </Route>

            {/* ── VICERRECTOR: gestión de usuarios ─────────────────────────── */}
            <Route element={<RoleRoute roles={['VICERRECTOR']} />}>
              <Route path="admin/usuarios" element={<UsuariosPage />} />
            </Route>

            {/* ── Compartido (todos los roles autenticados) ───────────── */}
            <Route path="perfil" element={<PerfilPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
