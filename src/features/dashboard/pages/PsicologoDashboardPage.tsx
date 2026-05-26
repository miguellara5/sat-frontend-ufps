import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, BookOpen, ShieldAlert } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { alertsApi, followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

interface EstudianteAC012 {
  codigo: string;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  moduloAcu012: string;
}

function nombreCompleto(e: EstudianteAC012) {
  return [e.primerNombre, e.segundoNombre, e.primerApellido, e.segundoApellido]
    .filter(Boolean).join(' ');
}

export const PsicologoDashboardPage = () => {
  const navigate = useNavigate();
  const [ac012, setAc012] = useState<EstudianteAC012[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendientes, setPendientes] = useState(0);
  const [atendidos, setAtendidos] = useState(0);
  const [conCita, setConCita] = useState(0);

  useEffect(() => {
    Promise.allSettled([
      alertsApi.get<EstudianteAC012[]>(API_ENDPOINTS.alerts.ac012Legacy),
      followupApi.get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones, {
        params: { servicio: 'PSICOLOGIA' },
      }),
    ]).then(([acRes, postRes]) => {
      if (acRes.status === 'fulfilled') setAc012(acRes.value.data);
      if (postRes.status === 'fulfilled') {
        const casos = postRes.value.data.filter(
          (p) => p.status === 'APPOINTMENT_SCHEDULED' || p.status === 'ATTENDED',
        );
        setPendientes(casos.filter((p) => p.status === 'APPOINTMENT_SCHEDULED').length);
        setAtendidos(casos.filter((p) => p.status === 'ATTENDED').length);
        setConCita(
          casos.filter(
            (p) =>
              p.status === 'APPOINTMENT_SCHEDULED' &&
              (p.notes?.includes('[Reunión agendada]') ?? false),
          ).length,
        );
      }
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <RolePageHeader
        title="Dashboard"
        subtitle="Panel de seguimiento psicológico - SAT UFPS"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Citas pendientes</p>
          <p className="text-4xl font-extrabold mt-1" style={{ color: '#C0392B' }}>{pendientes}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Reuniones agendadas</p>
          <p className="text-4xl font-extrabold text-amber-600 mt-1">{conCita}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Atendidos</p>
          <p className="text-4xl font-extrabold text-green-600 mt-1">{atendidos}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => navigate('/psicologo/casos')}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left hover:shadow-md hover:border-red-200 transition-all group"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-100 transition-colors">
              <Stethoscope size={20} />
            </div>
            <h3 className="font-bold text-gray-800">Mis casos</h3>
          </div>
          <p className="text-sm text-gray-500">Estudiantes derivados para atención psicológica</p>
          <p className="text-xs font-semibold mt-3" style={{ color: '#C0392B' }}>Ir a mis casos →</p>
        </button>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-gray-50 text-gray-600">
              <BookOpen size={20} />
            </div>
            <h3 className="font-bold text-gray-800">Bitácoras</h3>
          </div>
          <p className="text-sm text-gray-500">Accede a las bitácoras desde la vista de tus casos activos</p>
        </div>
      </div>

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <ShieldAlert size={18} className="text-gray-600" />
          <h2 className="font-bold text-gray-800">Estudiantes AC012</h2>
          <span className="text-xs text-gray-400">({ac012.length})</span>
        </div>
        {loading ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
          </div>
        ) : ac012.length === 0 ? (
          <p className="px-6 py-10 text-sm text-center text-gray-400">Sin datos disponibles.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Módulo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {ac012.map((e) => (
                  <tr key={e.codigo} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-800">{nombreCompleto(e)}</td>
                    <td className="px-6 py-3 text-gray-500 font-mono text-xs">{e.codigo}</td>
                    <td className="px-6 py-3 text-gray-600 text-xs">{e.moduloAcu012}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default PsicologoDashboardPage;
