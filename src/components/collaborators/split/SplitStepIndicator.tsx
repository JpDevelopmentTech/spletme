import { Check } from "lucide-react";
import type { SplitStep } from "@/types/collaborator-split.types";

interface SplitStepIndicatorProps {
  step: SplitStep;
}

const STEPS: { id: Exclude<SplitStep, "done">; label: string }[] = [
  { id: "terms", label: "El split" },
  { id: "songs", label: "Canciones" },
];

/**
 * Dónde va la persona en el flujo. Son dos pasos de verdad (el segundo
 * depende del primero), así que se numeran y se unen con una línea.
 */
export function SplitStepIndicator({ step }: SplitStepIndicatorProps) {
  const current = step === "done" ? STEPS.length : STEPS.findIndex((s) => s.id === step);

  return (
    <ol className="flex items-center gap-2" aria-label="Pasos">
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.id} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            {i > 0 && <span aria-hidden="true" className={`h-px w-5 ${done || active ? "bg-[#FF8A3D]" : "bg-white/20"}`} />}
            <span
              aria-hidden="true"
              className={`flex h-[18px] w-[18px] items-center justify-center rounded-full font-mono text-[10px] font-semibold ${
                done ? "bg-[#FF5C00] text-white" : active ? "bg-[#F7EDE6] text-[#1C1D22]" : "bg-white/[0.10] text-white/60"
              }`}
            >
              {done ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`text-[12px] ${active ? "font-semibold text-white" : "text-white/60"}`}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
