interface PostulacionesStatCardProps {
  label: string;
  value: number;
  color: string;
  bg: string;
  border: string;
}

export function PostulacionesStatCard({ label, value, color, bg, border }: PostulacionesStatCardProps) {
  return (
    <div className={`${bg} border ${border} rounded-2xl p-5`}>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide leading-tight">{label}</p>
      <p className={`text-3xl font-extrabold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

export default PostulacionesStatCard;
