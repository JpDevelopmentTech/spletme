interface SplitStatusBadgeProps {
  hasSplit: boolean;
  /** Compact size for dense sub-rows like album track rows. */
  compact?: boolean;
}

/**
 * Normalized split status pill ("Con split" / "Sin split") shared across music,
 * album, and label tables.
 */
export function SplitStatusBadge({ hasSplit, compact = false }: SplitStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full ${
        compact ? "px-2 py-1" : "px-2.5 py-1"
      }`}
      style={{
        backgroundColor: hasSplit ? "rgba(69, 211, 154, 0.12)" : "rgba(255, 92, 0, 0.16)",
      }}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: hasSplit ? "#45D39A" : "#FF8A3D" }}
      />
      <span
        className={`${compact ? "text-[10.5px]" : "text-[11.5px]"} font-semibold`}
        style={{ color: hasSplit ? "#45D39A" : "#FF8A3D" }}
      >
        {hasSplit ? "Con split" : "Sin split"}
      </span>
    </span>
  );
}
