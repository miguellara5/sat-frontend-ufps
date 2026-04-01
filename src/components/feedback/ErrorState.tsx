import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState = ({
  message = 'Ocurrió un error inesperado. Por favor intente de nuevo.',
  onRetry,
}: ErrorStateProps) => (
  <div className="flex flex-col items-center gap-4 py-10 max-w-md mx-auto">
    <Alert variant="error" message={message} className="w-full" />
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry}>
        Reintentar
      </Button>
    )}
  </div>
);

export default ErrorState;
