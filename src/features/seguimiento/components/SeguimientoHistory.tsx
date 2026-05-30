import { useEffect, useState } from 'react';
import {
  FileText, ClipboardList, Brain, Stethoscope,
  CheckCircle, XCircle, Clock, AlertTriangle, RefreshCw,
} from 'lucide-react';
import { seguimientoService }          from '../services/seguimientoService';
import { postulacionService }           from '../../materias/services/postulacionService';
import { historiaPsicologicaService, MOTIVO_LABELS }
                                        from '../../psicologo/services/historiaPsicologicaService';
import { historiaClinicaService }       from '../../medico/services/historiaClinicaService';
import type { Seguimiento }             from '../types';
import type { Postulacion }             from '../../materias/types';
import type { HistoriaPsicologica }     from '../../psicologo/services/historiaPsicologicaService';
import type { HistoriaClinica }         from '../../medico/services/historiaClinicaService';

// ── Modelo unificado de evento ─────────────────────────────────────────────────

type TipoEvento = 'bitacora' | 'postulacion' | 'psicologo' | 'medico';

interface EventoTimeline {
  id:          string;
  tipo:        TipoEvento;
  fecha:       Date;
  titulo:      string;
  descripcion?: string;
  etiqueta:    string;
  detalle?:    string;
  dotColor:    string;   // Tailwind bg-*
  cardBorder:  string;   // Tailwind border-*
  tagBg:       string;   // Tailwind bg-* (claro)
  tagText:     string;   // Tailwind text-*
  Icon:        React.ElementType;
}

// ── Configuraciones por rol / estado ──────────────────────────────────────────

const ROL_CFG: Record<string, { dot: string; border: string; tagBg: string; tagText: string; label: string }> = {
  docente:     { dot: 'bg-blue-500',   border: 'border-blue-200',   tagBg: 'bg-blue-50',   tagText: 'text-blue-700',   label: 'Docente' },
  psicologo:   { dot: 'bg-purple-500', border: 'border-purple-200', tagBg: 'bg-purple-50', tagText: 'text-purple-700', label: 'Psicólogo/a' },
  coordinador: { dot: 'bg-emerald-500',border: 'border-emerald-200',tagBg: 'bg-emerald-50',tagText: 'text-emerald-700',label: 'Jefe de Plan' },
  vicerrector: { dot: 'bg-indigo-500', border: 'border-indigo-200', tagBg: 'bg-indigo-50', tagText: 'text-indigo-700', label: 'Vicerrector/a' },
};

const ESTADO_CFG: Record<string, {
  dot: string; border: string; tagBg: string; tagText: string;
  label: string; Icon: React.ElementType;
}> = {
  PENDIENTE: {
    dot: 'bg-amber-400',   border: 'border-amber-200',
    tagBg: 'bg-amber-50',  tagText: 'text-amber-700',
    label: 'Postulación creada', Icon: Clock,
  },
  APROBADA: {
    dot: 'bg-green-500',   border: 'border-green-200',
    tagBg: 'bg-green-50',  tagText: 'text-green-700',
    label: 'Postulación aprobada', Icon: CheckCircle,
  },
  RECHAZADA: {
    dot: 'bg-red-500',     border: 'border-red-200',
    tagBg: 'bg-red-50',    tagText: 'text-red-700',
    label: 'Postulación rechazada', Icon: XCircle,
  },
};

// ── Mappers ────────────────────────────────────────────────────────────────────

function mapBitacora(s: Seguimiento): EventoTimeline {
  const cfg = ROL_CFG[s.rol] ?? ROL_CFG['docente'];
  return {
    id:          s.id ?? `b-${s.fechaRegistro ?? Math.random()}`,
    tipo:        'bitacora',
    fecha:       new Date(s.fechaRegistro ?? Date.now()),
    titulo:      'Nota de seguimiento',
    descripcion: s.texto,
    etiqueta:    cfg.label,
    dotColor:    cfg.dot,
    cardBorder:  cfg.border,
    tagBg:       cfg.tagBg,
    tagText:     cfg.tagText,
    Icon:        FileText,
  };
}

function mapPostulacion(p: Postulacion): EventoTimeline {
  const cfg = ESTADO_CFG[p.estado] ?? ESTADO_CFG['PENDIENTE'];
  return {
    id:          `post-${p.id}`,
    tipo:        'postulacion',
    fecha:       new Date(p.fechaPostulacion),
    titulo:      cfg.label,
    descripcion: p.justificacion,
    etiqueta:    p.estado,
    detalle:     p.observacion ?? undefined,
    dotColor:    cfg.dot,
    cardBorder:  cfg.border,
    tagBg:       cfg.tagBg,
    tagText:     cfg.tagText,
    Icon:        cfg.Icon,
  };
}

function mapPsicologo(h: HistoriaPsicologica): EventoTimeline {
  const motivo =
    h.motivoConsulta === 'OTRA' && h.motivoPersonalizado
      ? h.motivoPersonalizado
      : MOTIVO_LABELS[h.motivoConsulta];
  return {
    id:          `psi-${h.id}`,
    tipo:        'psicologo',
    fecha:       new Date(h.fecha),
    titulo:      'Atención psicológica',
    descripcion: h.problematicaActual,
    etiqueta:    motivo,
    detalle:     h.diagnostico ? `Diagnóstico: ${h.diagnostico}` : undefined,
    dotColor:    'bg-violet-500',
    cardBorder:  'border-violet-200',
    tagBg:       'bg-violet-50',
    tagText:     'text-violet-700',
    Icon:        Brain,
  };
}

function mapMedico(h: HistoriaClinica): EventoTimeline {
  const resumen = [
    h.antecedentesPatologicos && `Patológicos: ${h.antecedentesPatologicos}`,
    h.observaciones,
  ].filter(Boolean).join(' · ');
  return {
    id:          `med-${h.id}`,
    tipo:        'medico',
    fecha:       new Date(h.createdAt),
    titulo:      'Historia clínica registrada',
    descripcion: resumen || undefined,
    etiqueta:    'Médico/a de bienestar',
    dotColor:    'bg-sky-500',
    cardBorder:  'border-sky-200',
    tagBg:       'bg-sky-50',
    tagText:     'text-sky-700',
    Icon:        Stethoscope,
  };
}

// ── Helpers de visualización ───────────────────────────────────────────────────

function formatFecha(d: Date): string {
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatHora(d: Date): string {
  return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

function mismodia(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

// ── Leyenda ────────────────────────────────────────────────────────────────────

const LEYENDA = [
  { dot: 'bg-blue-500',   label: 'Docente',        Icon: FileText      },
  { dot: 'bg-purple-500', label: 'Psicólogo/a',    Icon: FileText      },
  { dot: 'bg-emerald-500',label: 'Jefe de Plan',   Icon: FileText      },
  { dot: 'bg-amber-400',  label: 'Postulación',    Icon: ClipboardList },
  { dot: 'bg-violet-500', label: 'Atenc. psicol.', Icon: Brain         },
  { dot: 'bg-sky-500',    label: 'Historia clínica',Icon: Stethoscope  },
];

// ── Componente principal ───────────────────────────────────────────────────────

interface SeguimientoHistoryProps {
  codigoEstudiante: string;
}

export const SeguimientoHistory = ({ codigoEstudiante }: SeguimientoHistoryProps) => {
  const [eventos,  setEventos]  = useState<EventoTimeline[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [parcial,  setParcial]  = useState(false); // alguna fuente falló pero hay datos
  const [vacio,    setVacio]    = useState(false);

  const cargar = async () => {
    setLoading(true);
    setParcial(false);

    const [binnRes, postRes, psicRes, medRes] = await Promise.allSettled([
      seguimientoService.getByEstudiante(codigoEstudiante).then((r) => r.data),
      postulacionService.porEstudiante(codigoEstudiante),
      historiaPsicologicaService.listarPorEstudiante(codigoEstudiante),
      historiaClinicaService.obtenerPorEstudiante(codigoEstudiante),
    ]);

    const all: EventoTimeline[] = [];
    let hayFallo = false;

    if (binnRes.status === 'fulfilled') {
      all.push(...binnRes.value.map(mapBitacora));
    } else { hayFallo = true; }

    if (postRes.status === 'fulfilled') {
      all.push(...postRes.value.map(mapPostulacion));
    } else { hayFallo = true; }

    if (psicRes.status === 'fulfilled') {
      all.push(...psicRes.value.map(mapPsicologo));
    } else { hayFallo = true; }

    if (medRes.status === 'fulfilled' && medRes.value) {
      all.push(mapMedico(medRes.value));
    }

    all.sort((a, b) => b.fecha.getTime() - a.fecha.getTime());

    setEventos(all);
    setVacio(all.length === 0);
    if (hayFallo && all.length > 0) setParcial(true);
    setLoading(false);
  };

  useEffect(() => {
    if (!codigoEstudiante) return;
    void cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codigoEstudiante]);

  // ── Render: cargando ────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Historial de seguimiento</h3>
        <div className="flex items-center justify-center py-10 gap-3 text-gray-400">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-blue-500 animate-spin" />
          <span className="text-sm">Cargando historial…</span>
        </div>
      </div>
    );
  }

  // ── Render: sin eventos ─────────────────────────────────────────────────────
  if (vacio) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Historial de seguimiento</h3>
        <div className="flex flex-col items-center justify-center py-10 text-gray-400 gap-2">
          <ClipboardList size={36} className="opacity-30" />
          <p className="text-sm">Sin eventos registrados para este estudiante.</p>
        </div>
      </div>
    );
  }

  // ── Render: timeline ────────────────────────────────────────────────────────
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

      {/* Encabezado */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-gray-800">Historial de seguimiento</h3>
          <p className="text-xs text-gray-400 mt-0.5">{eventos.length} evento{eventos.length !== 1 ? 's' : ''} registrado{eventos.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => void cargar()}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          title="Actualizar"
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Aviso de carga parcial */}
      {parcial && (
        <div className="mx-6 mt-4 flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <AlertTriangle size={13} />
          Algunos servicios no respondieron — el historial puede estar incompleto.
        </div>
      )}

      {/* Leyenda */}
      <div className="px-6 pt-4 pb-2 flex flex-wrap gap-3">
        {LEYENDA.map(({ dot, label, Icon }) => (
          <span key={label} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className={`w-2.5 h-2.5 rounded-full ${dot} inline-block`} />
            <Icon size={11} className="text-gray-400" />
            {label}
          </span>
        ))}
      </div>

      {/* Timeline */}
      <div className="px-6 pb-6 pt-2">
        <div className="relative">
          {/* Línea vertical */}
          <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-100" />

          <div className="space-y-5">
            {eventos.map((ev, idx) => {
              const prev = eventos[idx - 1];
              const nuevoDia = !prev || !mismodia(prev.fecha, ev.fecha);

              return (
                <div key={ev.id}>
                  {/* Separador de día */}
                  {nuevoDia && (
                    <div className="flex items-center gap-3 mb-4 mt-2">
                      <div className="w-10 shrink-0" />
                      <div className="flex-1 h-px bg-gray-100" />
                      <span className="text-xs font-semibold text-gray-400 whitespace-nowrap px-2 py-0.5 bg-gray-50 rounded-full border border-gray-100">
                        {formatFecha(ev.fecha)}
                      </span>
                      <div className="flex-1 h-px bg-gray-100" />
                    </div>
                  )}

                  {/* Evento */}
                  <div className="relative flex gap-4">
                    {/* Dot */}
                    <div
                      className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${ev.dotColor}`}
                    >
                      <ev.Icon size={16} className="text-white" />
                    </div>

                    {/* Tarjeta */}
                    <div className={`flex-1 bg-white border rounded-xl p-4 shadow-sm ${ev.cardBorder} hover:shadow-md transition-shadow`}>
                      {/* Header de tarjeta */}
                      <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${ev.tagBg} ${ev.tagText}`}>
                            {ev.etiqueta}
                          </span>
                          <span className="text-sm font-semibold text-gray-800">
                            {ev.titulo}
                          </span>
                        </div>
                        <span className="text-[11px] text-gray-400 shrink-0 tabular-nums">
                          {formatHora(ev.fecha)}
                        </span>
                      </div>

                      {/* Descripción */}
                      {ev.descripcion && (
                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap line-clamp-4">
                          {ev.descripcion}
                        </p>
                      )}

                      {/* Detalle extra */}
                      {ev.detalle && (
                        <p className={`text-xs mt-2 font-medium ${ev.tagText} border-t ${ev.cardBorder} pt-2`}>
                          {ev.detalle}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeguimientoHistory;
