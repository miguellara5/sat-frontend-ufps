import { useEffect, useState } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { ChevronLeft, Mail, IdCard, CheckCircle2, XCircle } from 'lucide-react';
import { AccionesGestion } from '../components/AccionesGestion';
import { siaApi, followupApi } from '../../../lib/axios';
import type { EstudianteSIAPerfil } from '../../estudiante/services/estudiantePropioService';
import type { EntradaBitacoraAPI } from '../../estudiante/services/estudiantePropioService';

export const EstudianteDetallePage = () => {
  const navigate = useNavigate();
  const { materiaId, estudianteId } = useParams<{ materiaId: string; estudianteId: string }>();
  const [perfil, setPerfil]     = useState<EstudianteSIAPerfil | null>(null);
  const [bitacora, setBitacora] = useState<EntradaBitacoraAPI[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  useEffect(() => {
    if (!estudianteId) return;
    const fetchAll = async () => {
      try {
        setLoading(true);
        const perfilRes = await siaApi.get<EstudianteSIAPerfil>(
          `/api/sia/estudiantes/${estudianteId}`,
        );
        setPerfil(perfilRes.data);

        followupApi
          .get<EntradaBitacoraAPI[]>(`/api/v1/binnacle/${estudianteId}`)
          .then((r) => setBitacora(r.data))
          .catch(() => {});
      } catch {
        setError('No se pudo cargar el perfil del estudiante.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [estudianteId]);

  if (!materiaId || !estudianteId) return <Navigate to="/materias" replace />;

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-red-600 animate-spin" />
      </div>
    );
  }

  if (error || !perfil) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-gray-500">
        <XCircle size={48} className="text-red-400" />
        <p className="text-sm">{error || 'Estudiante no encontrado.'}</p>
        <button
          onClick={() => navigate(`/materias/${materiaId}`)}
          className="px-4 py-2 rounded-xl text-white text-sm font-semibold"
          style={{ backgroundColor: '#C0392B' }}
        >
          Volver a la materia
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        to={`/materias/${materiaId}`}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
      >
        <ChevronLeft size={16} />
        Volver al listado de estudiantes
      </Link>

      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0 space-y-5">
          {/* Header card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center shrink-0">
                <span className="text-red-600 font-bold text-lg">
                  {perfil.nombre.charAt(0)}{perfil.apellido.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-900">
                  {perfil.apellido}, {perfil.nombre}
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">{perfil.programa}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                    Código: {perfil.codigo}
                  </span>
                  {perfil.ac012 && (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-semibold">
                      AC012
                    </span>
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                    perfil.estado === 'ACTIVO'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {perfil.estado}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Información */}
          <Section title="Información del Estudiante" icon={<IdCard size={18} className="text-red-500" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <InfoField label="Email" value={perfil.correo} icon={<Mail size={14} className="text-gray-400" />} />
              <InfoField label="Código" value={perfil.codigo} />
              <InfoField label="Programa" value={perfil.programa} />
              <InfoField label="Estado" value={perfil.estado} />
            </div>
          </Section>

          {/* AC012 status */}
          <Section title="Estado de Riesgo" icon={<CheckCircle2 size={18} className="text-red-500" />}>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                perfil.ac012 ? 'bg-red-100' : 'bg-green-100'
              }`}>
                {perfil.ac012
                  ? <XCircle size={24} className="text-red-600" />
                  : <CheckCircle2 size={24} className="text-green-600" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  {perfil.ac012 ? 'Estudiante con AC012' : 'Sin alerta AC012'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Nivel de riesgo: {perfil.riesgo} / 5
                </p>
              </div>
            </div>
          </Section>

          {/* Seguimientos */}
          {bitacora.length > 0 && (
            <Section title="Historial de Seguimiento" icon={<CheckCircle2 size={18} className="text-red-500" />}>
              <div className="space-y-3">
                {bitacora.slice(0, 5).map((b) => (
                  <div key={b.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-medium">
                          {b.role}
                        </span>
                        <p className="text-sm text-gray-700 mt-2 leading-relaxed">{b.text}</p>
                      </div>
                      {(b.createdAt ?? b.fecha) && (
                        <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">
                          {new Date(b.createdAt ?? b.fecha!).toLocaleDateString('es-CO', {
                            day: '2-digit', month: 'short', year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>

        <AccionesGestion mode="detalle" materiaId={materiaId} estudianteId={estudianteId} />
      </div>
    </div>
  );
};

const Section = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
    <h3 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-5">{icon}{title}</h3>
    {children}
  </div>
);

const InfoField = ({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">{icon}{value}</p>
  </div>
);

export default EstudianteDetallePage;
