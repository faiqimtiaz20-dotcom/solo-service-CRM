'use client';

export default function FilterChips({
  options,
  value,
  onChange,
  allLabel = 'All',
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  allLabel?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <button
        type="button"
        onClick={() => onChange('')}
        className={`px-3 py-1.5 text-sm rounded-full border ${
          value === '' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        {allLabel}
      </button>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 text-sm rounded-full border ${
            value === o.value ? 'bg-primary-600 text-white border-primary-600' : 'bg-white border-slate-200 text-slate-600'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
