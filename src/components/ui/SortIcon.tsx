import { ChevronUp, ChevronDown } from 'lucide-react';

interface SortIconProps {
  active: boolean;
  dir: 'asc' | 'desc';
}

export function SortIcon({ active, dir }: SortIconProps) {
  if (!active) return <ChevronUp size={12} className="inline ml-0.5 opacity-30" />;
  return dir === 'asc'
    ? <ChevronUp size={12} className="inline ml-0.5" />
    : <ChevronDown size={12} className="inline ml-0.5" />;
}

export default SortIcon;
