import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
}

export const EmptyState = ({ message = 'No hay datos disponibles.' }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
    <Inbox size={40} strokeWidth={1.5} />
    <p className="text-sm italic">{message}</p>
  </div>
);

export default EmptyState;
