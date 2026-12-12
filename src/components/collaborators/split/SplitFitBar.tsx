import type { SongFit } from "@/types/collaborator-split.types";
import { formatSplitPercentage } from "@/utils/collaboratorSplit.utils";

interface SplitFitBarProps {
  /** Lo que ya tienen los demás colaboradores en la canción. */
  others: number;
  /** El split nuevo de la persona. */
  percentage: number;
  fit: SongFit;
}

/**
 * La canción como una barra del 100 %: lo que ya está repartido en gris y, a
 * continuación, el split nuevo. Si no cabe, el tramo nuevo se pinta en rojo
 * hasta el borde, para que se vea que choca y no solo que «falla».
 *
 * El tramo nuevo crece con `scaleX` desde la izquierda, no con `width`: así el
 * ajuste del porcentaje no recalcula el layout de cada fila.
 */
export function SplitFitBar({ others, percentage, fit }: SplitFitBarProps) {
  const overflow = fit.status === "overflow";
  const blocked = fit.status === "blocked";
  const shown = blocked ? 0 : Math.min(percentage, fit.available);

  return (
    <span
      role="img"
      aria-label={`${formatSplitPercentage(others)} ya repartido, ${formatSplitPercentage(fit.available)} libre`}
      className="relative block h-1.5 w-full overflow-hidden rounded-full bg-white/[0.10]"
    >
      <span className="absolute inset-y-0 left-0 rounded-full bg-white/[0.34]" style={{ width: `${others}%` }} />
      <span
        className={`absolute inset-y-0 w-full origin-left rounded-full transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
          overflow ? "bg-[#FF8F92]" : "bg-[#FF8A3D]"
        }`}
        style={{ left: `${others}%`, transform: `scaleX(${shown / 100})` }}
      />
    </span>
  );
}
