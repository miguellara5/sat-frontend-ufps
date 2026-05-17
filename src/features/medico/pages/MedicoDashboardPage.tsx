import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

export const MedicoDashboardPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pendientes, setPendientes] = useState(0);
  const [atendidos, setAtendidos] = useState(0);

  useEffect(() => {
    followupApi
      .get<PostulacionBackend[]>(API_ENDPOINTS.followup.postulaciones)
      .then((r) => {
        const casos = r.data.filter(
          (p) => p.status === 'APPOINTMENT_SCHEDULED' || p.status === 'ATTENDED',
        );
        setPendientes(casos.filter((p) => p.status === 'APPOINTMENT_SCHEDULED').length);
        setAtendidos(casos.filter((p) => p.status === 'ATTENDED').length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <RolePageHeader
        title="Dashboard"
        subtitle="Panel de seguimiento médico — SAT UFPS"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Casos pendientes</p>
          <p className="text-4xl font-extrabold mt-1" style={{ color: '#C0392B' }}>
            {loading ? '—' : pendientes}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Atendidos</p>
          <p className="text-4xl font-extrabold text-green-600 mt-1">
            {loading ? '—' : atendidos}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate('/medico/casos')}
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left hover:shadow-md hover:border-red-200 transition-all group w-full max-w-md"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-100 transition-colors">
            <Stethoscope size={20} />
          </div>
          <h3 className="font-bold text-gray-800">Mis casos</h3>
        </div>
        <p className="text-sm text-gray-500">Estudiantes derivados para atención médica de bienestar</p>
        <p className="text-xs font-semibold mt-3" style={{ color: '#C0392B' }}>Ir a mis casos →</p>
      </button>
    </div>
  );
};

export default MedicoDashboardPage;
