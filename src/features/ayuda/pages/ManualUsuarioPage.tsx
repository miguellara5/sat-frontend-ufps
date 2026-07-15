import { Download, ExternalLink } from 'lucide-react';
import { RolePageHeader } from '../../../components/layout/RolePageHeader';
import { Card } from '../../../components/ui/Card';

const MANUAL_URL = '/manual-usuario.pdf';

export default function ManualUsuarioPage() {
  return (
    <div className="space-y-6">
      <RolePageHeader
        title="Manual de usuario"
        subtitle="Guía de uso del Sistema de Alertas Tempranas (SAT) para tu rol"
        actions={
          <div className="flex items-center gap-2">
            <a
              href={MANUAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <ExternalLink size={16} />
              Abrir en pestaña nueva
            </a>
            <a
              href={MANUAL_URL}
              download="Manual-Usuario-SAT-UFPS.pdf"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
              style={{ backgroundColor: '#C0392B' }}
            >
              <Download size={16} />
              Descargar PDF
            </a>
          </div>
        }
      />

      <Card className="p-0 overflow-hidden">
        <object
          data={MANUAL_URL}
          type="application/pdf"
          className="w-full"
          style={{ height: '80vh' }}
          aria-label="Manual de usuario del SAT"
        >
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center px-6">
            <p className="text-sm text-gray-500">
              Tu navegador no puede mostrar el PDF aquí directamente.
            </p>
            <a
              href={MANUAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold hover:underline"
              style={{ color: '#C0392B' }}
            >
              Abrir el manual en una pestaña nueva
            </a>
          </div>
        </object>
      </Card>
    </div>
  );
}
