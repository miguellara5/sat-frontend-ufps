interface RiskCounts {
  total: number;
  leve: number;
  moderado: number;
  critico: number;
  ac012: number;
}

interface CardConfig {
  label: string;
  value: number;
  bg: string;
  border: string;
  textLabel: string;
  textValue: string;
}

interface RiskSummaryCardsProps {
  counts: RiskCounts;
}

export const RiskSummaryCards = ({ counts }: RiskSummaryCardsProps) => {
  const cards: CardConfig[] = [
    {
      label: 'Total Estudiantes',
      value: counts.total,
      bg: 'bg-white',
      border: 'border-gray-200',
      textLabel: 'text-gray-600',
      textValue: 'text-gray-900',
    },
    {
      label: 'Riesgo Leve',
      value: counts.leve,
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      textLabel: 'text-yellow-600',
      textValue: 'text-yellow-500',
    },
    {
      label: 'Riesgo Moderado',
      value: counts.moderado,
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      textLabel: 'text-orange-600',
      textValue: 'text-orange-500',
    },
    {
      label: 'Riesgo Crítico',
      value: counts.critico,
      bg: 'bg-red-50',
      border: 'border-red-200',
      textLabel: 'text-red-600',
      textValue: 'text-red-500',
    },
    {
      label: 'AC012',
      value: counts.ac012,
      bg: 'bg-gray-100',
      border: 'border-gray-300',
      textLabel: 'text-gray-600',
      textValue: 'text-gray-700',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map(({ label, value, bg, border, textLabel, textValue }) => (
        <div
          key={label}
          className={`${bg} border ${border} rounded-2xl px-5 py-4`}
        >
          <p className={`text-xs font-semibold ${textLabel}`}>{label}</p>
          <p className={`text-4xl font-bold mt-1 ${textValue}`}>
            {String(value).padStart(2, '0')}
          </p>
        </div>
      ))}
    </div>
  );
};

export default RiskSummaryCards;
