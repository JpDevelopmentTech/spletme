import type { SongFit, SplitCandidateSong } from "@/types/collaborator-split.types";
import { formatSplitPercentage } from "@/utils/collaboratorSplit.utils";

interface SongFitLabelProps {
  song: SplitCandidateSong;
  fit: SongFit;
  /** Solo el dueño puede saber que existe su split; a los demás no se les nombra. */
  showOwnerContext: boolean;
}

/**
 * Lo que pasará en la canción, dicho en palabras: el color de la barra nunca va
 * solo. Los dos casos que impiden elegirla van en rojo; los que cambian algo
 * (sumar a la persona, sustituir su split) en ámbar; el resto, neutro.
 */
export function SongFitLabel({ song, fit, showOwnerContext }: SongFitLabelProps) {
  const { text, tone } = describe(song, fit, showOwnerContext);
  return <span className={`truncate text-[11px] ${TONES[tone]}`}>{text}</span>;
}

const TONES = {
  neutral: "text-white/50",
  change: "text-[#FFB48A]",
  danger: "text-[#FF8F92]",
};

function describe(
  song: SplitCandidateSong,
  fit: SongFit,
  showOwnerContext: boolean,
): { text: string; tone: keyof typeof TONES } {
  switch (fit.status) {
    case "blocked":
      return {
        text: showOwnerContext ? "Falta tu split en esta canción" : "Aún no admite reparto",
        tone: "danger",
      };
    case "overflow":
      return { text: `No cabe: solo queda ${formatSplitPercentage(fit.available)}`, tone: "danger" };
    case "replaces":
      return {
        text: `Sustituye su ${formatSplitPercentage(song.currentPercentage ?? 0)} actual`,
        tone: "change",
      };
    case "adds":
      return { text: "Se suma como colaborador", tone: "change" };
    default:
      return { text: `Libre ${formatSplitPercentage(fit.available)}`, tone: "neutral" };
  }
}
