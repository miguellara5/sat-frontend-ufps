import { useEffect, useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { estudiantePropioService } from '../services/estudiantePropioService';
import type { EstudianteSIAPerfil, CursoEstudiante, EntradaBitacoraAPI } from '../services/estudiantePropioService';

function NivelRiesgoChip({ riesgo }: { riesgo: number }) {
  const cfg: Record<number, { label: string; classes: string }> = {
    1: { label: 'Riesgo Crítico',  classes: 'bg-red-100 text-red-700' },
    2: { label: 'Riesgo Alto',     classes: 'bg-orange-100 text-orange-700' },
    3: { label: 'Riesgo Medio',    classes: 'bg-amber-100 text-amber-700' },
    4: { label: 'Riesgo Bajo',     classes: 'bg-yellow-100 text-yellow-700' },
    5: { label: 'Sin riesgo',      classes: 'bg-green-100 text-green-700' },
  };
  const { label, classes } = cfg[riesgo] ?? { label: `Nivel ${riesgo}`, classes: 'bg-gray-100 text-gray-700' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${classes}`}>
      <span className="material-symbols-outlined text-base">warning</span>
      {label}
    </span>
  );
}

export default function MisAlertasPage() {
  const user = useAuthStore((s) => s.user);
  const [perfil, setPerfil]         = useState<EstudianteSIAPerfil | null>(null);
  const [cursos, setCursos]         = useState<CursoEstudiante[]>([]);
  const [bitacora, setBitacora]     = useState<EntradaBitacoraAPI[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  useEffect(() => {
    if (!user?.sub) return;
    const fetchAll = async () => {
      try {
        setLoading(true);
        const perfilRes = await estudiantePropioService.getPerfilByEmail(user.sub!);
        const est = perfilRes.data;
        setPerfil(est);

        const [cursosRes, bitacoraRes] = await Promise.allSettled([
          estudiantePropioService.getCursosAc012(est.codigo),
          estudiantePropioService.getBitacora(est.codigo),
        ]);

        if (cursosRes.status === 'fulfilled') setCursos(cursosRes.value.data);
        if (bitacoraRes.status === 'fulfilled') setBitacora(bitacoraRes.value.data);
      } catch {
        setError('No se pudo cargar la información de alertas. Verifica tu conexión.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user?.sub]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-10 h-10 rounded-full border-4 border-surface-container-high border-t-primary animate-spin" />
      </div>
    );
  }

  if (error || !perfil) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-on-surface-variant">
        <span className="material-symbols-outlined text-5xl">error</span>
        <p className="font-body text-sm">{error || 'No se encontró información del estudiante.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-headline font-extrabold text-3xl text-on-surface">Mis Alertas</h1>
        <p className="font-body text-on-surface-variant mt-1">
          Estado académico y alertas de permanencia
        </p>
      </div>

      {/* Perfil resumen */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-3xl text-on-primary-container">person</span>
          </div>
          <div className="flex-1">
            <h2 className="font-headline font-bold text-xl text-on-surface">
              {perfil.nombre} {perfil.apellido}
            </h2>
            <p className="font-body text-sm text-on-surface-variant">{perfil.programa}</p>
            <p className="font-body text-xs text-on-surface-variant mt-0.5">
              Código: <span className="font-semibold text-on-surface">{perfil.codigo}</span>
            </p>
          </div>
          <NivelRiesgoChip riesgo={perfil.riesgo} />
        </div>

        {perfil.ac012 && (
          <div className="mt-4 flex items-start gap-3 px-4 py-3 bg-error-container rounded-xl">
            <span className="material-symbols-outlined text-on-error-container text-xl mt-0.5">warning</span>
            <div>
              <p className="font-label text-sm font-semibold text-on-error-container">
                Estudiante clasificado AC012
              </p>
              <p className="font-body text-xs text-on-error-container/80 mt-0.5">
                Estás matriculado en la materia AC012 (Competencias Comunicativas). Tu permanencia académica está siendo monitoreada.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Cursos en alerta */}
      {perfil.ac012 && (
        <div className="bg-surface-container-lowest rounded-xl shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-container flex items-center gap-2">
            <span className="material-symbols-outlined text-error text-xl">school</span>
            <h2 className="font-headline font-bold text-base text-on-surface">
              Materias con alerta AC012
            </h2>
          </div>
          {cursos.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10 text-on-surface-variant">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
              <p className="font-body text-sm">No hay cursos AC012 adicionales identificados.</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-container">
              {cursos.map((c) => (
                <div key={`${c.codigo}-${c.grupo}`} className="px-6 py-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-error-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-on-error-container text-lg">book</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-body text-sm font-semibold text-on-surface">{c.nombre}</p>
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">
                      Código {c.codigo} · Grupo {c.grupo}
                      {c.docenteNombre && ` · ${c.docenteNombre}`}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-error-container text-on-error-container rounded-full text-xs font-semibold">
                    AC012
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!perfil.ac012 && (
        <div className="flex flex-col items-center gap-4 py-12 text-on-surface-variant bg-surface-container-lowest rounded-2xl shadow-card">
          <span className="material-symbols-outlined text-5xl text-tertiary">check_circle</span>
          <p className="font-headline font-bold text-lg text-on-surface">Sin alertas activas</p>
          <p className="font-body text-sm text-center max-w-xs">
            No tienes alertas de permanencia activas en este momento. ¡Sigue así!
          </p>
        </div>
      )}

      {/* Historial de seguimientos */}
      {bitacora.length > 0 && (
        <div className="bg-surface-container-lowest rounded-xl shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-surface-container flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-xl">history_edu</span>
            <h2 className="font-headline font-bold text-base text-on-surface">
              Seguimientos recibidos
            </h2>
          </div>
          <div className="divide-y divide-surface-container">
            {bitacora.map((entrada) => (
              <div key={entrada.id} className="px-6 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-surface-container rounded-full font-label text-xs text-on-surface-variant">
                        {entrada.role}
                      </span>
                    </div>
                    <p className="font-body text-sm text-on-surface leading-relaxed">{entrada.text}</p>
                  </div>
                  {(entrada.createdAt ?? entrada.fecha) && (
                    <span className="shrink-0 font-body text-xs text-on-surface-variant whitespace-nowrap">
                      {new Date(entrada.createdAt ?? entrada.fecha!).toLocaleDateString('es-CO', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
