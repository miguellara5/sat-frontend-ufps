interface SemaphoreProps {
  nivel: 'Alto' | 'Medio' | 'Bajo';
}

export const Semaphore = ({ nivel }: SemaphoreProps) => {
  const colorMap = {
    Alto: 'bg-red-500',
    Medio: 'bg-yellow-500',
    Bajo: 'bg-green-500',
  };

  return (
    <div className="flex items-center space-x-2">
      <div className={`w-3 h-3 rounded-full ${colorMap[nivel]}`} />
      <span className="text-sm font-medium">{nivel}</span>
    </div>
  );
};

export default Semaphore;
