type Props = { status: 'active' | 'completed' };

export default function StatusBadge({ status }: Props) {
  const cls =
    status === 'completed'
      ? 'bg-green-100 text-green-800'
      : 'bg-blue-100 text-blue-800';
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      {status}
    </span>
  );
}
