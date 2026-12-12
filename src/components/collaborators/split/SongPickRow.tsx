import { Music } from "lucide-react";
import { TriCheckbox } from "@/components/ui/TriCheckbox";
import { SPLIT_COVER_FALLBACKS } from "@/constants/collaborator-split.mock";
import { isSelectableFit } from "@/utils/collaboratorSplit.utils";
import type { SongFit, SplitCandidateSong } from "@/types/collaborator-split.types";
import { SplitFitBar } from "./SplitFitBar";
import { SongFitLabel } from "./SongFitLabel";

interface SongPickRowProps {
  song: SplitCandidateSong;
  fit: SongFit;
  percentage: number;
  checked: boolean;
  onToggle: () => void;
  /** Nombre del álbum, cuando la fila se ve fuera de él (pestaña Canciones). */
  albumTitle?: string;
  /** Dentro de un álbum la fila va sangrada y sin portada. */
  nested?: boolean;
  coverIndex: number;
  showOwnerContext: boolean;
}

/**
 * Una canción que se puede marcar. Toda la fila es la etiqueta de la casilla,
 * así que se marca haciendo clic en cualquier parte. Las que no admiten el
 * split se quedan visibles (y atenuadas) con el motivo, en vez de desaparecer:
 * si faltan sin explicación, parece que la búsqueda no las encuentra.
 */
export function SongPickRow({
  song,
  fit,
  percentage,
  checked,
  onToggle,
  albumTitle,
  nested = false,
  coverIndex,
  showOwnerContext,
}: SongPickRowProps) {
  const selectable = isSelectableFit(fit);
  const subtitle = albumTitle ? `${song.artist} · ${albumTitle}` : song.albumId ? song.artist : `${song.artist} · Sencillo`;

  return (
    <li>
      <label
        className={`grid items-center gap-x-3 gap-y-1.5 rounded-2xl px-3 py-2.5 transition-colors ${
          nested ? "grid-cols-[auto_minmax(0,1fr)] pl-9 sm:grid-cols-[auto_minmax(0,1fr)_176px]" : "grid-cols-[auto_40px_minmax(0,1fr)] sm:grid-cols-[auto_40px_minmax(0,1fr)_176px]"
        } ${selectable ? "cursor-pointer hover:bg-white/[0.05]" : "cursor-not-allowed"} ${
          checked ? "bg-[#FF5C00]/[0.08]" : ""
        }`}
      >
        <TriCheckbox checked={checked} disabled={!selectable} onChange={onToggle} label={song.title} />

        {!nested && (
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${selectable ? "" : "opacity-50"}`}
            style={{ background: SPLIT_COVER_FALLBACKS[coverIndex % SPLIT_COVER_FALLBACKS.length] }}
          >
            <Music className="h-4 w-4 text-white/70" />
          </span>
        )}

        <span className={`flex min-w-0 flex-col gap-0.5 ${selectable ? "" : "opacity-60"}`}>
          <span className="truncate text-[13px] font-semibold text-white">{song.title}</span>
          <span className="truncate text-[11.5px] text-white/50">{subtitle}</span>
          <span className="sm:hidden">
            <SongFitLabel song={song} fit={fit} showOwnerContext={showOwnerContext} />
          </span>
        </span>

        <span className="hidden min-w-0 flex-col gap-1.5 sm:flex">
          <SplitFitBar others={song.othersPercentage} percentage={percentage} fit={fit} />
          <SongFitLabel song={song} fit={fit} showOwnerContext={showOwnerContext} />
        </span>
      </label>
    </li>
  );
}
