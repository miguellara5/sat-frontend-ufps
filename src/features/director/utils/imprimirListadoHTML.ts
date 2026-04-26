/**
 * Genera una vista de impresión utilizando un iframe oculto para evitar bloqueadores de popups.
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
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 24px; color: #1f2937; line-height: 1.5; }
    h1 { color: #C0392B; font-size: 1.5rem; margin: 0 0 4px; border-bottom: 2px solid #FADBD8; padding-bottom: 8px; }
    .sub { font-size: 0.9rem; color: #4b5563; margin: 8px 0 16px; font-weight: 500; }
    .meta { font-size: 0.75rem; color: #9ca3af; margin-bottom: 20px; font-style: italic; }
    table { width: 100%; border-collapse: collapse; font-size: 0.85rem; margin-top: 10px; }
    th, td { border: 1px solid #e5e7eb; padding: 10px 12px; text-align: left; }
    th { background: #f9fafb; font-weight: 600; color: #374151; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.025em; }
    tr:nth-child(even) { background: #fcfcfc; }
    @media print {
      body { margin: 10mm; }
      @page { margin: 10mm; }
    }
  </style>
</head>
<body>
  <h1>${esc(titulo)}</h1>
  ${subtitulo ? `<p class="sub">${esc(subtitulo)}</p>` : ''}
  <p class="meta">Generado el: ${esc(new Date().toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' }))}</p>
  <table>
    <thead><tr>${th}</tr></thead>
    <tbody>${trs}</tbody>
  </table>
</body>
</html>`;

  // Crear un iframe oculto
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document || iframe.contentDocument;
  if (!doc) {
    alert('Error al generar el documento de impresión.');
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  // Esperar a que el contenido cargue y disparar la impresión
  setTimeout(() => {
    if (iframe.contentWindow) {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      
      // Eliminar el iframe después de cerrar el diálogo de impresión
      // (algunos navegadores bloquean esto, así que lo hacemos con un pequeño retraso)
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }
  }, 500);
}
