import { useState } from 'react';
import type { BarChartWidgetData } from '../../types/reportTypes';
import { Card } from '../../../../components/ui/Card';

interface Props {
  widget: BarChartWidgetData;
}

export const BarChartWidget = ({ widget }: Props) => {
  const [activeSeries, setActiveSeries] = useState<string | null>(null);

  const isHorizontal = widget.orientation === 'horizontal';
  const isStacked = widget.stacked;

  // Encontrar valor máximo para la escala
  const categoryTotals: number[] = widget.categories.map((_, catIdx) => {
    if (isStacked) {
      return widget.series.reduce((sum, s) => sum + (s.data[catIdx] || 0), 0);
    }
    return Math.max(...widget.series.map((s) => s.data[catIdx] || 0));
  });

  const maxValue = Math.max(...categoryTotals, 1);

  return (
    <Card className="p-6 border border-gray-100 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-bold text-gray-800">{widget.title}</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {widget.categories.length} categorías analizadas
          </p>
        </div>

        {/* Legend */}
        {widget.series.length > 1 && (
          <div className="flex flex-wrap items-center gap-3">
            {widget.series.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => setActiveSeries(activeSeries === s.name ? null : s.name)}
                className={`inline-flex items-center gap-1.5 text-xs transition-opacity cursor-pointer ${
                  activeSeries && activeSeries !== s.name ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-gray-600 font-medium">{s.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bar Rendering */}
      {isHorizontal ? (
        <div className="space-y-4">
          {widget.categories.map((category, catIdx) => {
            const totalRow = categoryTotals[catIdx];

            return (
              <div key={category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-700 truncate max-w-[240px] sm:max-w-md">
                    {category}
                  </span>
                  <span className="font-bold text-gray-800 ml-2">
                    {totalRow.toLocaleString('es-CO')}
                  </span>
                </div>

                {isStacked ? (
                  /* Stacked Horizontal Bar */
                  <div className="h-4 bg-gray-100 rounded-full flex overflow-hidden">
                    {widget.series.map((s) => {
                      const val = s.data[catIdx] || 0;
                      if (val <= 0) return null;
                      const widthPct = (val / maxValue) * 100;
                      const isDimmed = activeSeries && activeSeries !== s.name;

                      return (
                        <div
                          key={s.name}
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: s.color,
                          }}
                          title={`${s.name}: ${val}`}
                          className={`h-full transition-all duration-300 ${
                            isDimmed ? 'opacity-30' : 'opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                ) : (
                  /* Grouped/Single Horizontal Bar */
                  <div className="space-y-1">
                    {widget.series.map((s) => {
                      const val = s.data[catIdx] || 0;
                      const widthPct = (val / maxValue) * 100;
                      const isDimmed = activeSeries && activeSeries !== s.name;

                      return (
                        <div key={s.name} className="flex items-center gap-2">
                          <div className="flex-1 h-3.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              style={{
                                width: `${Math.max(widthPct, 2)}%`,
                                backgroundColor: s.color,
                              }}
                              className={`h-full rounded-full transition-all duration-300 ${
                                isDimmed ? 'opacity-30' : 'opacity-100'
                              }`}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-gray-600 w-10 text-right">
                            {val}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Vertical Bars */
        <div className="pt-6 pb-2">
          <div className="h-48 flex items-end justify-around gap-2 sm:gap-4 border-b border-gray-200 px-2">
            {widget.categories.map((category, catIdx) => {
              const val = widget.series[0]?.data[catIdx] || 0;
              const heightPct = Math.max((val / maxValue) * 100, 4);

              return (
                <div key={category} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-xs font-bold text-gray-700 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {val}
                  </span>
                  <div
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: widget.series[0]?.color ?? '#C0392B',
                    }}
                    className="w-full max-w-[48px] rounded-t-lg transition-all duration-300 group-hover:brightness-110"
                    title={`${category}: ${val}`}
                  />
                </div>
              );
            })}
          </div>
          {/* Category labels */}
          <div className="flex justify-around gap-2 sm:gap-4 mt-2 px-2">
            {widget.categories.map((cat) => (
              <span
                key={cat}
                className="flex-1 text-center text-xs font-medium text-gray-500 truncate"
                title={cat}
              >
                {cat}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
