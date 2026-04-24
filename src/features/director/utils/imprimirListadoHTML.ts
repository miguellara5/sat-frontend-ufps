/**
 * Abre una ventana con el listado listo para **Imprimir** o **Guardar como PDF**
 * (sin dependencias: el navegador genera el PDF).
 */
export function abrirVistaImprimibleListado(options: {
  titulo: string;
  subtitulo?: string;
  columnas: string[];
  filas: string[][];
}): void {
  const { titulo, subtitulo, columnas, filas } = options;
  const esc = (s: string) =>
    s
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');

  const th = columnas.map((c) => `<th>${esc(c)}</th>`).join('');
  const trs = filas
    .map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${esc(titulo)}</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; color: #1f2937; }
    h1 { color: #C0392B; font-size: 1.25rem; margin: 0 0 4px; }
    .sub { font-size: 0.8rem; color: #6b7280; margin-bottom: 16px; }
    .meta { font-size: 0.75rem; color: #9ca3af; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
    th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
    th { background: #f9fafb; font-weight: 600; }
    tr:nth-child(even) { background: #fafafa; }
    @media print {
      body { margin: 12mm; }
    }
  </style>
</head>
<body>
  <h1>${esc(titulo)}</h1>
  ${subtitulo ? `<p class="sub">${esc(subtitulo)}</p>` : ''}
  <p class="meta">Generado: ${esc(new Date().toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }))}</p>
  <table>
    <thead><tr>${th}</tr></thead>
    <tbody>${trs}</tbody>
  </table>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 200);
    });
  </script>
</body>
</html>`;

  const w = window.open('', '_blank', 'noopener,noreferrer');
  if (!w) {
    return;
  }
  w.document.write(html);
  w.document.close();
}
