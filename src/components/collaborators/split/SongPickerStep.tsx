import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { Segmented } from "@/pages/panel/analytics/components/AnalyticsPanel";
import { TriCheckbox } from "@/components/ui/TriCheckbox";
import { isSelectableFit, normalizeSearch } from "@/utils/collaboratorSplit.utils";
import type { CollaboratorSplitDraft } from "@/hooks/useCollaboratorSplitDraft";
import type { SplitCandidateSong, SplitPickerTab } from "@/types/collaborator-split.types";
import { SongPickRow } from "./SongPickRow";
import { AlbumPickGroup } from "./AlbumPickGroup";

interface SongPickerStepProps {
  draft: CollaboratorSplitDraft;
  showOwnerContext: boolean;
}

const BLOCKED_FIT = { status: "blocked", available: 0 } as const;

/**
 * Paso 2: dónde se aplica el split. Una búsqueda sobre todo el catálogo y dos
 * formas de recorrerlo: por álbum, para aplicarlo a todas sus pistas de una
 * vez, o canción por canción. Las dos comparten la misma selección, y buscar
 * solo cambia lo que se ve, nunca lo que está marcado.
 */
export function SongPickerStep({ draft, showOwnerContext }: SongPickerStepProps) {
  const { songs, albums, fits, selected, percentage } = draft;
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<SplitPickerTab>("albums");
  /** Álbumes que la persona abrió o cerró a mano, frente a lo que decide la búsqueda. */
  const [flipped, setFlipped] = useState<Set<string>>(new Set());

  const albumTitle = useMemo(() => new Map(albums.map((a) => [a.id, a.title])), [albums]);
  const albumIndex = useMemo(() => new Map(albums.map((a, i) => [a.id, i])), [albums]);
  const needle = normalizeSearch(query);

  const visibleSongs = songs.filter((song) =>
    normalizeSearch(`${song.title} ${song.artist} ${albumTitle.get(song.albumId ?? "") ?? ""}`).includes(needle),
  );
  const visibleSingles = visibleSongs.filter((s) => s.albumId === null);
  const visibleAlbums = albums.filter((album) => visibleSongs.some((s) => s.albumId === album.id));

  const eligibleVisible = visibleSongs.filter((s) => isSelectableFit(fits.get(s.id) ?? BLOCKED_FIT));
  const chosenVisible = eligibleVisible.filter((s) => selected.has(s.id)).length;
  const empty = visibleSongs.length === 0;

  const flip = (id: string) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const renderSong = (song: SplitCandidateSong, i: number, withAlbum: boolean) => (
    <SongPickRow
      key={song.id}
      song={song}
      fit={fits.get(song.id) ?? BLOCKED_FIT}
      percentage={percentage}
      checked={selected.has(song.id)}
      onToggle={() => draft.toggleSong(song.id)}
      albumTitle={withAlbum && song.albumId ? albumTitle.get(song.albumId) : undefined}
      coverIndex={song.albumId ? (albumIndex.get(song.albumId) ?? i) : albums.length + i}
      showOwnerContext={showOwnerContext}
    />
  );

  return (
    <div className="flex min-h-0 flex-col gap-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="glass-control flex flex-1 items-center gap-2.5 rounded-full px-4 py-[10px] focus-within:ring-2 focus-within:ring-[#FF5C00]/70">
          <Search className="h-4 w-4 flex-shrink-0 text-white/50" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar canción, álbum o artista…"
            aria-label="Buscar en tu catálogo"
            className="w-full border-none bg-transparent p-0 text-[12.5px] text-white placeholder:text-white/50 focus:outline-none focus:ring-0"
          />
        </label>
        <Segmented
          label="Recorrer el catálogo por"
          value={tab}
          onChange={setTab}
          options={[
            { value: "albums", label: "Álbumes" },
            { value: "songs", label: "Canciones" },
          ]}
        />
      </div>

      {eligibleVisible.length > 0 && (
        <label className="flex cursor-pointer items-center gap-3 px-3 text-[12px] text-white/70">
          <TriCheckbox
            checked={chosenVisible === eligibleVisible.length}
            indeterminate={chosenVisible > 0}
            onChange={() => draft.toggleMany(eligibleVisible.map((s) => s.id))}
            label="Marcar todas las que se ven"
          />
          {needle
            ? `Marcar las ${eligibleVisible.length} que coinciden y admiten el split`
            : `Marcar las ${eligibleVisible.length} que admiten el split`}
        </label>
      )}

      <div className="hidden-scroll -mx-1 max-h-[min(440px,48vh)] min-h-[240px] overflow-y-auto px-1">
        {empty ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-center">
            <SearchX className="h-6 w-6 text-white/50" />
            <p className="text-[13px] text-white/70">Nada en tu catálogo coincide con «{query}».</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="glass-control rounded-full px-4 py-2 text-[12px] font-semibold text-white hover:bg-white/[0.12]"
            >
              Limpiar búsqueda
            </button>
          </div>
        ) : tab === "songs" ? (
          <ul className="flex flex-col gap-0.5">{visibleSongs.map((song, i) => renderSong(song, i, true))}</ul>
        ) : (
          <ul className="flex flex-col gap-1">
            {visibleAlbums.map((album) => {
              // Si se llegó al álbum por una de sus canciones, se abre solo y enseña esas.
              const byTrack = needle !== "" && !normalizeSearch(album.title).includes(needle);
              const tracks = (byTrack ? visibleSongs : songs).filter((s) => s.albumId === album.id);
              return (
                <AlbumPickGroup
                  key={album.id}
                  album={album}
                  songs={tracks}
                  fits={fits}
                  percentage={percentage}
                  selected={selected}
                  expanded={byTrack !== flipped.has(album.id)}
                  onToggleExpanded={() => flip(album.id)}
                  onToggleAlbum={() => draft.toggleAlbum(album)}
                  onToggleSong={draft.toggleSong}
                  coverIndex={albumIndex.get(album.id) ?? 0}
                  showOwnerContext={showOwnerContext}
                />
              );
            })}
            {visibleSingles.length > 0 && (
              <li className="flex flex-col gap-0.5 pt-2">
                <span className="px-3 pb-1 font-mono text-[9.5px] font-medium tracking-[1.2px] text-white/50">
                  SENCILLOS
                </span>
                <ul className="flex flex-col gap-0.5">{visibleSingles.map((song, i) => renderSong(song, i, false))}</ul>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
