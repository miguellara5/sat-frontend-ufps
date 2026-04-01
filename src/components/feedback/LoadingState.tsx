import { Spinner } from '../Spinner';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState = ({ message }: LoadingStateProps) => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <Spinner />
    {message && <p className="text-sm text-gray-500">{message}</p>}
  </div>
);

export default LoadingState;
