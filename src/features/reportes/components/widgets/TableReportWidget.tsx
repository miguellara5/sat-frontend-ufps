import { useState, useMemo } from 'react';
import type { TableWidgetData } from '../../types/reportTypes';
import { Card } from '../../../../components/ui/Card';
import { Pagination } from '../../../../components/ui/Pagination';
import { SortIcon } from '../../../../components/ui/SortIcon';
import { Search } from 'lucide-react';

interface Props {
  widget: TableWidgetData;
}

type SortDir = 'asc' | 'desc';

function renderCellContent(colId: string, value: unknown) {
  if (value === null || value === undefined || value === '') {
    return <span className="text-gray-400">—</span>;
  }

  const strVal = String(value);

  // Semáforo de riesgo / AC012
  if (colId === 'nivel' || colId === 'nivelRiesgo') {
    const upper = strVal.toUpperCase();
    if (upper.includes('AC012')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-900 text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          AC012
        </span>
      );
    }
    if (upper.includes('CRÍTIC') || upper.includes('CRITIC') || upper.includes('ROJO')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          Crítico
        </span>
      );
    }
    if (upper.includes('MODERAD') || upper.includes('NARANJA')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          Moderado
        </span>
      );
    }
    if (upper.includes('LEVE') || upper.includes('AMARILLO')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
          Leve
        </span>
      );
    }
    if (upper.includes('VERDE') || upper.includes('SIN')) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          Sin riesgo
        </span>
      );
    }
  }

  // Días sin atención
  if (colId === 'daysWithoutAttention' || colId === 'diasSinAtencion') {
    const num = Number(value);
    const badgeColor =
      num >= 45
        ? 'bg-red-100 text-red-700 font-bold'
        : num >= 30
        ? 'bg-amber-100 text-amber-800 font-semibold'
        : 'text-gray-700';

    return (
      <span className={`inline-block px-2 py-0.5 rounded-md text-xs ${badgeColor}`}>
        {num} días
      </span>
    );
  }

  // Estado de postulación o matrícula
  if (colId === 'estado' || colId === 'matricula') {
    const upper = strVal.toUpperCase();
    if (upper.includes('APROB') || upper.includes('MATRICULADO') || upper.includes('COMPLET')) {
      return (
        <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          {strVal}
        </span>
      );
    }
    if (upper.includes('PENDIENT') || upper.includes('SEGUIMIENTO') || upper.includes('PROCES')) {
      return (
        <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
          {strVal}
        </span>
      );
    }
    if (upper.includes('RECHAZ') || upper.includes('CONDICION') || upper.includes('RETIR')) {
      return (
        <span className="inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-200">
          {strVal}
        </span>
      );
    }
  }

  // Promedio
  if (colId === 'promedio' || colId === 'average') {
    const num = Number(value);
    const color = !isNaN(num) && num < 3.0 ? 'text-red-600 font-bold' : 'text-gray-900 font-semibold';
    return <span className={color}>{strVal}</span>;
  }

  return <span>{strVal}</span>;
}

export const TableReportWidget = ({ widget }: Props) => {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const handleSort = (colId: string) => {
    if (sortKey === colId) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(colId);
      setSortDir('asc');
    }
  };

  const filteredAndSortedRows = useMemo(() => {
    let rows = [...widget.rows];

    // Búsqueda rápida
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      rows = rows.filter((r) =>
        Object.values(r).some((val) =>
          String(val).toLowerCase().includes(q)
        )
      );
    }

    // Ordenamiento
    if (sortKey) {
      rows.sort((a, b) => {
        const valA = a[sortKey] ?? '';
        const valB = b[sortKey] ?? '';

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortDir === 'asc' ? valA - valB : valB - valA;
        }

        const cmp = String(valA).localeCompare(String(valB), 'es-CO', {
          numeric: true,
        });
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }

    return rows;
  }, [widget.rows, search, sortKey, sortDir]);

  // Reset page when search or sort changes
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedRows.slice(start, start + pageSize);
  }, [filteredAndSortedRows, currentPage, pageSize]);

  return (
    <Card className="border border-gray-100 overflow-hidden flex flex-col justify-between">
      {/* Header and Search */}
      <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-gray-800">{widget.title}</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {filteredAndSortedRows.length} registros encontrados
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Buscar en la tabla..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition-all"
          />
        </div>
      </div>

      {/* Table content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/75 border-b border-gray-100">
              {widget.columns.map((col) => {
                const alignClass =
                  col.align === 'center'
                    ? 'text-center'
                    : col.align === 'right'
                    ? 'text-right'
                    : 'text-left';

                return (
                  <th
                    key={col.id}
                    onClick={() => handleSort(col.id)}
                    className={`px-4 py-3 text-xs font-semibold text-gray-600 select-none cursor-pointer hover:bg-gray-100/60 transition-colors ${alignClass}`}
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        col.align === 'center'
                          ? 'justify-center'
                          : col.align === 'right'
                          ? 'justify-end'
                          : 'justify-start'
                      }`}
                    >
                      <span>{col.header}</span>
                      <SortIcon
                        active={sortKey === col.id}
                        dir={sortKey === col.id ? sortDir : 'desc'}
                      />
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, idx) => (
                <tr
                  key={idx}
                  className="hover:bg-gray-50/80 transition-colors"
                >
                  {widget.columns.map((col) => {
                    const alignClass =
                      col.align === 'center'
                        ? 'text-center'
                        : col.align === 'right'
                        ? 'text-right'
                        : 'text-left';

                    return (
                      <td
                        key={col.id}
                        className={`px-4 py-3.5 whitespace-nowrap ${alignClass}`}
                      >
                        {renderCellContent(col.id, row[col.id])}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={widget.columns.length}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  No se encontraron resultados para los criterios seleccionados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={currentPage}
        totalItems={filteredAndSortedRows.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </Card>
  );
};
