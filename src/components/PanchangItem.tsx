// components/PanchangItem.tsx
interface PanchangItemProps {
  label: string;
  value?: string;
}

export default function PanchangItem({ label, value }: PanchangItemProps) {
  return (
    <div className="flex gap-1 whitespace-nowrap">
      <span className="font-semibold">{label}:</span>
      <span>{value ?? '-'}</span>
    </div>
  );
}
