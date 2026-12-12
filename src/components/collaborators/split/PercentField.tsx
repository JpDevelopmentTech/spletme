interface PercentFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  /** Con un valor válido el borde pasa a ámbar. */
  active: boolean;
}

/** Cifra grande con su «%» al lado, como en los demás editores de split. */
export function PercentField({ value, onChange, placeholder, label, active }: PercentFieldProps) {
  return (
    <span
      className={`flex w-[148px] flex-shrink-0 items-center gap-1.5 rounded-2xl bg-white/[0.06] px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#FF5C00]/70 ${
        active ? "border-[1.5px] border-[#FF8A3D]" : "border border-white/[0.14]"
      }`}
    >
      <input
        type="number"
        inputMode="decimal"
        min={0}
        max={100}
        step="0.01"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full border-none bg-transparent p-0 font-mono text-[22px] font-semibold text-white placeholder:text-white/35 focus:outline-none focus:ring-0"
      />
      <span className="font-mono text-[15px] font-semibold text-white/50">%</span>
    </span>
  );
}
