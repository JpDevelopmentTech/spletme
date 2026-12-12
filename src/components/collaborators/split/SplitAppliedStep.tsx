import { CircleCheck } from "lucide-react";
import type { SplitApplySummary } from "@/types/collaborator-split.types";
import { formatSplitPercentage } from "@/utils/collaboratorSplit.utils";

interface SplitAppliedStepProps {
  summary: SplitApplySummary;
  percentage: number;
  name: string;
}

/**
 * Cierre del flujo: cuántas canciones recibieron el split y qué cambió de
 * paso, para que la persona no tenga que ir a comprobar canción por canción.
 */
export function SplitAppliedStep({ summary, percentage, name }: SplitAppliedStepProps) {
  const songs = (n: number) => `${n} ${n === 1 ? "canción" : "canciones"}`;
  const details = [
    summary.added > 0 && `En ${songs(summary.added)} se sumó como colaborador.`,
    summary.replaced > 0 && `En ${songs(summary.replaced)} sustituyó el split que ya tenía.`,
  ].filter(Boolean);

  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#45D39A]/[0.14]">
        <CircleCheck className="h-7 w-7 text-[#45D39A]" />
      </span>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-[22px] font-light text-white">
          {name} tiene el {formatSplitPercentage(percentage)} en {songs(summary.total)}
        </h3>
        {details.map((line) => (
          <p key={String(line)} className="text-[12.5px] text-white/65">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
