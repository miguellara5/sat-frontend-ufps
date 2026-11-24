import { useState } from 'react';
import type { DonutChartWidgetData } from '../../types/reportTypes';
import { Card } from '../../../../components/ui/Card';

interface Props {
  widget: DonutChartWidgetData;
}

export const DonutChartWidget = ({ widget }: Props) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const radius = 60;
  const strokeWidth = 24;
  const center = 85;
  const circumference = 2 * Math.PI * radius;

  // Calcular offsets acumulados de forma inmutable
  const slicesWithOffsets = widget.slices.map((slice, index) => {
    const previousSum = widget.slices
      .slice(0, index)
      .reduce((acc, s) => acc + s.percentage, 0);
    const strokeDasharray = `${(slice.percentage / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -((previousSum / 100) * circumference);
    return { ...slice, strokeDasharray, strokeDashoffset, index };
  });

  const activeSlice = hoveredIndex !== null ? widget.slices[hoveredIndex] : null;

  return (
    <Card className="p-6 border border-gray-100 flex flex-col justify-between">
      <div className="mb-4">
        <h3 className="text-base font-bold text-gray-800">{widget.title}</h3>
        <p className="text-xs text-gray-400 mt-0.5">
          Total analizado: <span className="font-semibold text-gray-700">{widget.total.toLocaleString('es-CO')}</span>
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-2">
        {/* SVG Donut */}
        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 170 170">
            {/* Background ring */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              className="stroke-gray-100"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Segment arcs */}
            {slicesWithOffsets.map((slice) => {
              const isHovered = hoveredIndex === slice.index;
              return (
                <circle
                  key={slice.index}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={slice.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={slice.strokeDasharray}
                  strokeDashoffset={slice.strokeDashoffset}
                  strokeLinecap="butt"
                  fill="transparent"
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(slice.index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              );
            })}
          </svg>

          {/* Center Info */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
            {activeSlice ? (
              <>
                <span className="text-xs font-semibold text-gray-500 line-clamp-1">{activeSlice.label}</span>
                <span className="text-lg font-bold text-gray-900 leading-tight">
                  {activeSlice.value.toLocaleString('es-CO')}
                </span>
                <span className="text-[11px] font-medium text-gray-500">
                  {activeSlice.percentage.toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <span className="text-xl font-extrabold text-gray-900 tracking-tight">
                  {widget.centerLabel || widget.total.toLocaleString('es-CO')}
                </span>
                <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                  Total
                </span>
              </>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 w-full max-w-xs">
          {widget.slices.map((slice, i) => {
            const isHovered = hoveredIndex === i;
            return (
              <div
                key={slice.label}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                className={`flex items-center justify-between text-xs p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isHovered ? 'bg-gray-100/80 font-semibold' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-gray-700 truncate">{slice.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-right">
                  <span className="text-gray-900 font-semibold">{slice.value.toLocaleString('es-CO')}</span>
                  <span className="text-gray-400 w-10 text-right">({slice.percentage.toFixed(1)}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
