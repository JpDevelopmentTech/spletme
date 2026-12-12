import { ChevronDown, Disc3 } from "lucide-react";
import { TriCheckbox } from "@/components/ui/TriCheckbox";
import { SPLIT_COVER_FALLBACKS } from "@/constants/collaborator-split.mock";
import { isSelectableFit } from "@/utils/collaboratorSplit.utils";
import type { SongFit, SplitCandidateAlbum, SplitCandidateSong } from "@/types/collaborator-split.types";
import { SongPickRow } from "./SongPickRow";

interface AlbumPickGroupProps {
  album: SplitCandidateAlbum;
  /** Las canciones del álbum que deja ver la búsqueda. */
  songs: SplitCandidateSong[];
  fits: Map<string, SongFit>;
  percentage: number;
  selected: Set<string>;
  expanded: boolean;
  onToggleExpanded: () => void;
  onToggleAlbum: () => void;
  onToggleSong: (id: string) => void;
  coverIndex: number;
  showOwnerContext: boolean;
}

/**
 * Un álbum como grupo: su casilla marca todas las canciones que admiten el
 * split y queda a medias (guion) si solo hay algunas. Desplegado, deja quitar o
 * añadir canciones sueltas, que es lo que pasa cuando una pista ya está llena.
 */
export function AlbumPickGroup({
  album,
  songs,
  fits,
  percentage,
  selected,
  expanded,
  onToggleExpanded,
  onToggleAlbum,
  onToggleSong,
  coverIndex,
  showOwnerContext,
}: AlbumPickGroupProps) {
  const eligible = album.songIds.filter((id) => {
    const fit = fits.get(id);
    return fit ? isSelectableFit(fit) : false;
  });
  const chosen = eligible.filter((id) => selected.has(id)).length;
  const all = eligible.length > 0 && chosen === eligible.length;
  const excluded = album.songIds.length - eligible.length;
  const listId = `album-${album.id}-songs`;

  return (
    <li className={`rounded-[20px] ${expanded ? "bg-white/[0.04]" : ""}`}>
      <div className="flex items-center gap-3 rounded-[20px] px-3 py-2.5 hover:bg-white/[0.05]">
        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
          <TriCheckbox
            checked={all}
            indeterminate={chosen > 0}
            disabled={eligible.length === 0}
            onChange={onToggleAlbum}
            label={`Todo el álbum ${album.title}`}
          />
          <span
            aria-hidden="true"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
            style={{ background: SPLIT_COVER_FALLBACKS[coverIndex % SPLIT_COVER_FALLBACKS.length] }}
          >
            <Disc3 className="h-4 w-4 text-white/75" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[13px] font-semibold text-white">{album.title}</span>
            <span className="truncate text-[11.5px] text-white/50">
              {album.artist} · {album.year} · {album.songIds.length} canciones
            </span>
          </span>
        </label>

        <span className="hidden flex-col items-end gap-0.5 text-right sm:flex">
          <span className="font-mono text-[11.5px] text-white/80">
            {chosen} de {eligible.length}
          </span>
          {excluded > 0 && (
            <span className="text-[10.5px] text-[#FF8F92]">
              {excluded} no {excluded === 1 ? "admite" : "admiten"} el split
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-controls={listId}
          aria-label={expanded ? `Ocultar canciones de ${album.title}` : `Ver canciones de ${album.title}`}
          className="glass-control flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ease-out motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {expanded && (
        <ul id={listId} className="flex flex-col pb-1.5">
          {songs.map((song) => (
            <SongPickRow
              key={song.id}
              song={song}
              fit={fits.get(song.id) ?? { status: "blocked", available: 0 }}
              percentage={percentage}
              checked={selected.has(song.id)}
              onToggle={() => onToggleSong(song.id)}
              nested
              coverIndex={coverIndex}
              showOwnerContext={showOwnerContext}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
