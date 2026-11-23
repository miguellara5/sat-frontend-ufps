import type { NumericCardWidgetData } from '../../types/reportTypes';
import { Card } from '../../../../components/ui/Card';
import { TrendingUp, Users, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';

interface Props {
  widget: NumericCardWidgetData;
}

function renderWidgetIcon(id: string) {
  if (id.includes('dropout')) return <TrendingUp size={18} />;
  if (id.includes('coverage')) return <ShieldCheck size={18} />;
  if (id.includes('days') || id.includes('time')) return <Clock size={18} />;
  if (id.includes('unattended') || id.includes('pending') || id.includes('risk')) {
    return <AlertTriangle size={18} />;
  }
  return <Users size={18} />;
}

function getColorForId(id: string): { bg: string; text: string; iconBg: string } {
  if (id.includes('dropout')) {
    return { bg: 'bg-red-50/50', text: 'text-red-700', iconBg: 'bg-red-100 text-red-700' };
  }
  if (id.includes('coverage')) {
    return { bg: 'bg-emerald-50/50', text: 'text-emerald-700', iconBg: 'bg-emerald-100 text-emerald-700' };
  }
  if (id.includes('days') || id.includes('time')) {
    return { bg: 'bg-blue-50/50', text: 'text-blue-700', iconBg: 'bg-blue-100 text-blue-700' };
  }
  if (id.includes('unattended') || id.includes('pending')) {
    return { bg: 'bg-amber-50/50', text: 'text-amber-800', iconBg: 'bg-amber-100 text-amber-800' };
  }
  return { bg: 'bg-white', text: 'text-gray-900', iconBg: 'bg-gray-100 text-gray-700' };
}

export const NumericCardWidget = ({ widget }: Props) => {
  const color = getColorForId(widget.widgetId);

  return (
    <Card className={`p-5 border border-gray-100 flex flex-col justify-between transition-all hover:shadow-lg ${color.bg}`}>
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider line-clamp-1">
          {widget.title}
        </span>
        <div className={`p-2 rounded-xl shrink-0 ${color.iconBg}`}>
          {renderWidgetIcon(widget.widgetId)}
        </div>
      </div>
      <div className="flex items-baseline gap-1.5 mt-1">
        <span className={`text-3xl font-extrabold tracking-tight ${color.text}`}>
          {typeof widget.value === 'number'
            ? Number.isInteger(widget.value)
              ? widget.value.toLocaleString('es-CO')
              : widget.value.toFixed(1)
            : widget.value}
        </span>
        {widget.unit && (
          <span className="text-sm font-semibold text-gray-500">
            {widget.unit}
          </span>
        )}
      </div>
    </Card>
  );
};
