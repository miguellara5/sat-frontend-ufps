import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, CalendarCheck, CheckCircle2, ClipboardList } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { followupApi } from '../../../lib/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoints';
import type { PostulacionBackend } from '../../materias/services/postulacionService';

interface NavCardProps {
  title: string;
  description: string;
  cta: string;
  icon: React.ReactNode;
  to: string;
  accentClass: string;
}

function NavCard({ title, description, cta, icon, to, accentClass }: NavCardProps) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-left hover:shadow-md transition-all group w-full ${accentClass}`}
    >
      <div className="flex items-center gap-3 mb-3">
        {icon}
        <h3 className="font-bold text-gray-800">{title}</h3>
      </div>
      <p className="text-sm text-gray-500">{description}</p>
      <p className="text-xs font-semibold mt-3 text-blue-600 group-hover:underline">{cta} →</p>
    </button>
  );
}

export const MedicoDashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [conCita, setConCita] = useState(0);
  const [atendidos, setAtendidos] = useState(0);

  useEffect(() => {
    followupApi
      .get<PostulacionBackend[]>(API_ENDPOINTS.followup.applicationsGet, {
        params: { servicio: 'MEDICINA' },
      })
      .then((r) => {
        setConCita(r.data.filter((p) => p.status === 'NOTIFICADO_PARA_CITA').length);
        setAtendidos(r.data.filter((p) => p.status === 'ATENDIDO').length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <RolePageHeader
        title="Dashboard médico"
        subtitle="Panel de seguimiento médico — SAT UFPS"
      />

      {/* Estadísticas */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <CalendarCheck size={16} className="text-green-600" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Con cita</p>
          </div>
          <p className="text-4xl font-extrabold text-green-600">
            {loading ? '–' : conCita}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={16} className="text-blue-600" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Atendidos</p>
          </div>
          <p className="text-4xl font-extrabold text-blue-600">
            {loading ? '–' : atendidos}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <Stethoscope size={16} className="text-gray-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total casos</p>
          </div>
          <p className="text-4xl font-extrabold text-gray-700">
            {loading ? '–' : conCita + atendidos}
          </p>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <NavCard
          title="Casos derivados"
          description="Estudiantes referidos para atención médica con cita agendada"
          cta="Ver postulados"
          icon={
            <div className="p-2.5 rounded-xl bg-green-50 text-green-600 group-hover:bg-green-100 transition-colors">
              <CalendarCheck size={20} />
            </div>
          }
          to="/medico/postulados"
          accentClass="hover:border-green-200"
        />
        <NavCard
          title="Mis casos"
          description="Seguimiento activo y bitácora de atenciones médicas"
          cta="Ver casos"
          icon={
            <div className="p-2.5 rounded-xl bg-red-50 text-red-600 group-hover:bg-red-100 transition-colors">
              <Stethoscope size={20} />
            </div>
          }
          to="/medico/casos"
          accentClass="hover:border-red-200"
        />
        <NavCard
          title="Historia clínica"
          description="Consulta y registra antecedentes médicos de los estudiantes"
          cta="Ver historias"
          icon={
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-colors">
              <ClipboardList size={20} />
            </div>
          }
          to="/medico/historia-clinica"
          accentClass="hover:border-blue-200"
        />
      </div>
    </div>
  );
};

export default MedicoDashboardPage;
