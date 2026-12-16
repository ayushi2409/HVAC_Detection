interface StatItemProps {
  label: string;
  value: string | number;
}

export function StatItem({ label, value }: StatItemProps) {
  return (
    <div className="w-full rounded-lg border border-solid border-gray-200 bg-gray-50 p-4">
      <p className="m-0 text-sm text-gray-600">{label}</p>
      <p className="m-0 text-2xl font-medium text-gray-900">{value}</p>
    </div>
  );
}
