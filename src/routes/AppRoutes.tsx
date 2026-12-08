import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';
import RootLayout from '../layouts/RootLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuthStore } from '../store/authStore';
import { FullPageLoader } from '../components/feedback/FullPageLoader';
import { esJefeDePlan } from '../config/roles';
import { SessionGuard } from '../components/SessionGuard';

const MateriasListPage            = lazy(() => import('../features/materias/pages/MateriasListPage'));
const MateriaDetallePage          = lazy(() => import('../features/materias/pages/MateriaDetallePage'));
const EstudianteDetallePage       = lazy(() => import('../features/materias/pages/EstudianteDetallePage'));
const PostularEstudiantePage      = lazy(() => import('../features/materias/pages/PostularEstudiantePage'));
const PerfilAcademicoPage         = lazy(() => import('../features/materias/pages/PerfilAcademicoPage'));
const RiesgosPage                 = lazy(() => import('../features/materias/pages/RiesgosPage'));
const BitacoraPage                = lazy(() => import('../features/seguimiento/pages/BitacoraPage'));
const LoginPage                   = lazy(() => import('../features/auth/pages/LoginPage'));
const PerfilPage                  = lazy(() => import('../features/perfil/pages/PerfilPage'));
const JefePlanMateriasListPage    = lazy(() => import('../features/jefe-de-plan/pages/JefePlanMateriasListPage'));
const JefePlanMateriaDetallePage  = lazy(() => import('../features/jefe-de-plan/pages/JefePlanMateriaDetallePage'));
const JefePlanEstudianteDetallePage = lazy(() => import('../features/jefe-de-plan/pages/JefePlanEstudianteDetallePage'));
const PostulacionesListPage       = lazy(() => import('../features/jefe-de-plan/pages/PostulacionesListPage'));
const PostulacionDetallePage               = lazy(() => import('../features/jefe-de-plan/pages/PostulacionDetallePage'));
const JefePlanPostularEstudiantePage       = lazy(() => import('../features/jefe-de-plan/pages/JefePlanPostularEstudiantePage'));
const JefePlanHomePage                      = lazy(() => import('../features/jefe-de-plan/pages/JefePlanHomePage'));
const ReportesDashboardPage                 = lazy(() => import('../features/reportes/pages/ReportesDashboardPage'));
const ReportViewerPage                      = lazy(() => import('../features/reportes/pages/ReportViewerPage'));
const DashboardPage                         = lazy(() => import('../features/dashboard/pages/DashboardPage'));
const VicerrectorPostuladosPage             = lazy(() => import('../features/dashboard/pages/VicerrectorPostuladosPage'));
const PsicologoCasosPage                    = lazy(() => import('../features/dashboard/pages/PsicologoCasosPage'));
const PsicologoBitacoraPage                 = lazy(() => import('../features/dashboard/pages/PsicologoBitacoraPage'));
const PsicologoCitasPage                    = lazy(() => import('../features/psicologo/pages/PsicologoCitasPage'));
const PsicologoHistoriaPsicologicaPage      = lazy(() => import('../features/psicologo/pages/PsicologoHistoriaPsicologicaPage'));
const PsicologoHistoriaFamiliarPage         = lazy(() => import('../features/psicologo/pages/PsicologoHistoriaFamiliarPage'));
const MedicoDashboardPage                   = lazy(() => import('../features/medico/pages/MedicoDashboardPage'));
const MedicoCasosPage                       = lazy(() => import('../features/medico/pages/MedicoCasosPage'));
const MedicoCitasPage                       = lazy(() => import('../features/medico/pages/MedicoCitasPage'));
const MedicoBitacoraPage                    = lazy(() => import('../features/medico/pages/MedicoBitacoraPage'));
const MedicoPostuladosPage                  = lazy(() => import('../features/medico/pages/MedicoPostuladosPage'));
const MedicoHistoriaClinicaPage             = lazy(() => import('../features/medico/pages/MedicoHistoriaClinicaPage'));
const GoogleCallbackPage                    = lazy(() => import('../features/auth/pages/GoogleCallbackPage'));
const ForgotPasswordPage                    = lazy(() => import('../features/auth/pages/ForgotPasswordPage'));
const ResetPasswordPage                     = lazy(() => import('../features/auth/pages/ResetPasswordPage'));
const CrearContrasenaPage                   = lazy(() => import('../features/auth/pages/CrearContrasenaPage'));
const UsuariosPage                          = lazy(() => import('../features/admin/pages/UsuariosPage'));
const SugerenciasPage                       = lazy(() => import('../features/institucional/pages/SugerenciasPage'));
const ActividadesPage                       = lazy(() => import('../features/institucional/pages/ActividadesPage'));
const CitasPage                             = lazy(() => import('../features/vicerrector/pages/CitasPage'));
const EstudianteDashboardPage               = lazy(() => import('../features/estudiante/pages/EstudianteDashboardPage'));
const DatosPersonalesPage                   = lazy(() => import('../features/estudiante/pages/DatosPersonalesPage'));
const PerfilAcademicoEstudiantePage         = lazy(() => import('../features/estudiante/pages/PerfilAcademicoEstudiantePage'));
const PermanenciaPage                       = lazy(() => import('../features/estudiante/pages/PermanenciaPage'));
const BitacoraEstudiantePage                = lazy(() => import('../features/estudiante/pages/BitacoraEstudiantePage'));
const ExpedientePage                        = lazy(() => import('../features/estudiante/pages/ExpedientePage'));
const RiesgosEstudiantePage                 = lazy(() => import('../features/estudiante/pages/RiesgosEstudiantePage'));
const BeneficiosPage                        = lazy(() => import('../features/estudiante/pages/BeneficiosPage'));
const ActividadesEstudiantePage             = lazy(() => import('../features/estudiante/pages/ActividadesEstudiantePage'));
const ReunionesEstudiantePage               = lazy(() => import('../features/estudiante/pages/ReunionesEstudiantePage'));
const SolicitarCitaPage                     = lazy(() => import('../features/estudiante/pages/SolicitarCitaPage'));
const HistoriaMedicaEstudiantePage          = lazy(() =>
  import('../features/estudiante/pages/HistoriasEstudiantePage').then((m) => ({
    default: m.HistoriaMedicaEstudiantePage,
  })),
);
const HistoriaPsicologicaEstudiantePage     = lazy(() =>
  import('../features/estudiante/pages/HistoriasEstudiantePage').then((m) => ({
    default: m.HistoriaPsicologicaEstudiantePage,
  })),
);
const HistoriaFamiliarEstudiantePage        = lazy(() =>
  import('../features/estudiante/pages/HistoriasEstudiantePage').then((m) => ({
    default: m.HistoriaFamiliarEstudiantePage,
  })),
);
const ManualUsuarioPage                     = lazy(() => import('../features/ayuda/pages/ManualUsuarioPage'));

const LoginRoute = () => {
  const token = useAuthStore((state) => state.token);
  return token ? <Navigate to="/" replace /> : <LoginPage />;
};

const HomeRedirect = () => {
  const rol = useAuthStore((state) => state.user?.rol);
  if (rol === 'DOCENTE') return <Navigate to="/materias" replace />;
  if (esJefeDePlan(rol)) return <Navigate to="/director/inicio" replace />;
  if (rol === 'PSICOLOGO') return <Navigate to="/dashboard" replace />;
  if (rol === 'MEDICO') return <Navigate to="/medico" replace />;
  if (rol === 'ESTUDIANTE') return <Navigate to="/estudiante" replace />;
  if (rol === 'VICERRECTOR') return <Navigate to="/facultades" replace />;
  return <Navigate to="/perfil" replace />;
};

export const AppRoutes = () => (
  <BrowserRouter>
    <SessionGuard />
    <Suspense fallback={<FullPageLoader />}>
      <Routes>
        <Route element={<RootLayout />}>

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/recuperar-contrasena" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route path="/login/estudiante/google-callback" element={<GoogleCallbackPage />} />

          <Route
            path="/crear-contrasena"
            element={
              <PrivateRoute>
                <CrearContrasenaPage />
              </PrivateRoute>
            }
          />

          <Route
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<HomeRedirect />} />

            <Route element={<RoleRoute roles={['DOCENTE']} />}>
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

            {/* ── JEFE_DE_PLAN: Inicio · Materias · Postulados · Reportes ── */}
            <Route element={<RoleRoute roles={['JEFE_DE_PLAN']} />}>
              <Route path="director/inicio"   element={<JefePlanHomePage />} />
              <Route path="director/reportes" element={<Navigate to="/reportes" replace />} />
              <Route path="director"          element={<Navigate to="/director/inicio" replace />} />
              <Route path="director/materias">
                <Route index element={<JefePlanMateriasListPage />} />
                <Route path=":id" element={<JefePlanMateriaDetallePage />} />
                <Route path=":materiaId/estudiante/:estudianteId"                   element={<JefePlanEstudianteDetallePage />} />
                <Route path=":materiaId/estudiante/:estudianteId/postular"         element={<JefePlanPostularEstudiantePage />} />
                <Route path=":materiaId/estudiante/:estudianteId/perfil-academico" element={<PerfilAcademicoPage />} />
                <Route path=":materiaId/estudiante/:estudianteId/riesgos"          element={<RiesgosPage />} />
                <Route path=":materiaId/estudiante/:estudianteId/bitacora"         element={<BitacoraPage />} />
              </Route>
              <Route path="director/postulaciones">
                <Route index element={<PostulacionesListPage />} />
                <Route path=":id" element={<PostulacionDetallePage />} />
              </Route>
              {/* Perfil estudiante desde postulaciones del jefe */}
              <Route path="director/estudiante/:estudianteId"                   element={<JefePlanEstudianteDetallePage />} />
              <Route path="director/estudiante/:estudianteId/perfil-academico"  element={<PerfilAcademicoPage />} />
              <Route path="director/estudiante/:estudianteId/riesgos"           element={<RiesgosPage />} />
              <Route path="director/estudiante/:estudianteId/bitacora"          element={<BitacoraPage />} />
            </Route>

            {/* ── Dashboard PSICOLOGO (vista de seguimiento psicológico) ─── */}
            <Route element={<RoleRoute roles={['PSICOLOGO']} />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="dashboard/estudiante/:estudianteId"                   element={<EstudianteDetallePage />} />
              <Route path="dashboard/estudiante/:estudianteId/perfil-academico"  element={<PerfilAcademicoPage />} />
              <Route path="dashboard/estudiante/:estudianteId/riesgos"           element={<RiesgosPage />} />
              <Route path="dashboard/estudiante/:estudianteId/bitacora"          element={<BitacoraPage />} />
            </Route>

            {/* ── VICERRECTOR: Inicio · Postulados · Facultades · Usuarios
                              · Citas · Actividades (según documentación)    */}
            <Route element={<RoleRoute roles={['VICERRECTOR']} />}>
              {/* Inicio - vista jerárquica institucional (Facultades → Carreras → Periodos → Estudiantes) */}
              <Route path="vicerrector/dashboard"                                  element={<DashboardPage />} />
              {/* Facultades - misma vista institucional accesible desde el nav */}
              <Route path="facultades"                                              element={<DashboardPage />} />
              <Route path="facultades/estudiante/:estudianteId"                    element={<EstudianteDetallePage />} />
              <Route path="facultades/estudiante/:estudianteId/perfil-academico"   element={<PerfilAcademicoPage />} />
              <Route path="facultades/estudiante/:estudianteId/riesgos"            element={<RiesgosPage />} />
              <Route path="facultades/estudiante/:estudianteId/bitacora"           element={<BitacoraPage />} />
              {/* Postulados - gestión institucional */}
              <Route path="postulados"                                              element={<VicerrectorPostuladosPage />} />
              {/* Usuarios - CRUD de usuarios del sistema */}
              <Route path="admin/usuarios"                                          element={<UsuariosPage />} />
              {/* Citas - visualización de citas con áreas de apoyo */}
              <Route path="citas"                                                   element={<CitasPage />} />
              {/* Perfil de estudiante desde vicerrector/dashboard */}
              <Route path="vicerrector/estudiante/:estudianteId"                   element={<EstudianteDetallePage />} />
              <Route path="vicerrector/estudiante/:estudianteId/perfil-academico"  element={<PerfilAcademicoPage />} />
              <Route path="vicerrector/estudiante/:estudianteId/riesgos"           element={<RiesgosPage />} />
              <Route path="vicerrector/estudiante/:estudianteId/bitacora"          element={<BitacoraPage />} />
            </Route>

            {/* ── Reportes: solo JEFE_DE_PLAN y VICERRECTOR ─────────────── */}
            <Route element={<RoleRoute roles={['JEFE_DE_PLAN', 'VICERRECTOR']} />}>
              <Route path="reportes" element={<ReportesDashboardPage />} />
              <Route path="reportes/:reportId" element={<ReportViewerPage />} />
            </Route>

            {/* ── Actividades: VICERRECTOR, PSICOLOGO y MEDICO ──────────── */}
            <Route element={<RoleRoute roles={['VICERRECTOR', 'PSICOLOGO', 'MEDICO']} />}>
              <Route path="actividades" element={<ActividadesPage />} />
            </Route>

            {/* ── Sugerencias: todos los roles institucionales ──────────── */}
            <Route element={<RoleRoute roles={['DOCENTE', 'JEFE_DE_PLAN', 'PSICOLOGO', 'MEDICO', 'VICERRECTOR']} />}>
              <Route path="sugerencias" element={<SugerenciasPage />} />
            </Route>

            {/* ── Rutas exclusivas de PSICOLOGO ─────────────────────────── */}
            <Route element={<RoleRoute roles={['PSICOLOGO']} />}>
              <Route path="psicologo/citas"                                     element={<PsicologoCitasPage />} />
              <Route path="psicologo/casos"                                     element={<PsicologoCasosPage />} />
              <Route path="psicologo/bitacora/:codigoEstudiante"                element={<PsicologoBitacoraPage />} />
              <Route path="psicologo/historia-psicologica"                      element={<PsicologoHistoriaPsicologicaPage />} />
              <Route path="psicologo/historia-psicologica/:codigoEstudiante"    element={<PsicologoHistoriaPsicologicaPage />} />
              <Route path="psicologo/historia-familiar"                         element={<PsicologoHistoriaFamiliarPage />} />
              <Route path="psicologo/historia-familiar/:codigoEstudiante"       element={<PsicologoHistoriaFamiliarPage />} />
            </Route>

            <Route element={<RoleRoute roles={['ESTUDIANTE']} />}>
              <Route path="estudiante" element={<EstudianteDashboardPage />} />
              <Route path="estudiante/datos-personales"      element={<DatosPersonalesPage />} />
              <Route path="estudiante/perfil-academico"      element={<PerfilAcademicoEstudiantePage />} />
              <Route path="estudiante/permanencia"           element={<PermanenciaPage />} />
              <Route path="estudiante/bitacora"              element={<BitacoraEstudiantePage />} />
              <Route path="estudiante/expediente"            element={<ExpedientePage />} />
              <Route path="estudiante/riesgos"               element={<RiesgosEstudiantePage />} />
              <Route path="estudiante/beneficios"            element={<BeneficiosPage />} />
              <Route path="estudiante/actividades"           element={<ActividadesEstudiantePage />} />
              <Route path="estudiante/reuniones"             element={<ReunionesEstudiantePage />} />
              <Route path="estudiante/solicitar-cita"        element={<SolicitarCitaPage />} />
              <Route path="estudiante/historia-clinica"      element={<HistoriaMedicaEstudiantePage />} />
              <Route path="estudiante/historia-psicologica"  element={<HistoriaPsicologicaEstudiantePage />} />
              <Route path="estudiante/historia-familiar"     element={<HistoriaFamiliarEstudiantePage />} />
            </Route>

            {/* ── MEDICO ────────────────────────────────────────────────── */}
            <Route element={<RoleRoute roles={['MEDICO']} />}>
              <Route path="medico"                                          element={<MedicoDashboardPage />} />
              <Route path="medico/postulados"                               element={<MedicoPostuladosPage />} />
              <Route path="medico/casos"                                    element={<MedicoCasosPage />} />
              <Route path="medico/citas"                                    element={<MedicoCitasPage />} />
              <Route path="medico/bitacora/:codigoEstudiante"               element={<MedicoBitacoraPage />} />
              <Route path="medico/historia-clinica"                         element={<MedicoHistoriaClinicaPage />} />
              <Route path="medico/historia-clinica/:codigoEstudiante"       element={<MedicoHistoriaClinicaPage />} />
            </Route>

            <Route path="perfil" element={<PerfilPage />} />
            <Route path="ayuda"  element={<ManualUsuarioPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default AppRoutes;
