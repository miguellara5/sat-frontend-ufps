import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

interface RolePageHeaderProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  actions?: React.ReactNode;
}

export const RolePageHeader = ({
  title,
  subtitle,
  backTo,
  backLabel = 'Volver',
  actions,
}: RolePageHeaderProps) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
    <div>
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-2 transition-colors"
        >
          <ChevronLeft size={16} />
          {backLabel}
        </Link>
      )}
      <h1 className="text-3xl font-bold" style={{ color: '#C0392B' }}>
        {title}
      </h1>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
    {actions ? <div className="shrink-0">{actions}</div> : null}
  </div>
);

export default RolePageHeader;
