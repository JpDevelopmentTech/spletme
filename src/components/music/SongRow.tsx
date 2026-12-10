import { Link, useNavigate } from "react-router-dom";
import { Music, ShieldCheck, Users } from "lucide-react";
import {
  hasAnySplit,
  hasOwnerSplit,
  countAssignedSplits,
  countTotalSplits,
  getSongLabels,
  songLabelCount,
  getSongReleaseDate,
  formatReleaseDate,
} from "@/utils/music.utils";
import {
  viewerOwnsSong,
  viewerIsLabelUser,
  viewerSplitPercentage,
  viewerAmount,
} from "@/utils/ownerVisibility";
import { formatStreams, formatCurrency } from "@/utils/format.utils";
import { CopyButton } from "@/components/ui/CopyButton";
import { SongAlbumsBadge } from "./SongAlbumsBadge";
import { SongLabelsBadge } from "./SongLabelsBadge";
import { SplitCoverageMeter } from "@/components/labels/SplitCoverageMeter";
import { SONG_COLUMNS, songsGrid } from "./songsColumns";
import type { SongItem } from "@/types/music.types";

interface SongRowProps {
  song: SongItem;
  /**
   * Si la columna de dinero puede enseñar el ingreso de la canción. Solo cuando
   * quien mira es dueño de todo lo que hay en pantalla: para un colaborador, el
   * neto junto a su porcentaje delata el descuento del owner. Ver
   * `utils/ownerVisibility.ts`.
   */
  showsIncome?: boolean;
  /** Muestra la columna de ganancia del owner (solo para el owner). */
  showOwnerEarnings?: boolean;
  /** Abre los permisos de esta canción. Solo se ofrece en las que son del dueño o label autorizado. */
  onPermissions?: (song: SongItem) => void;
}

const visibility = (key: string) => SONG_COLUMNS.find((c) => c.key === key)!.visibility;

/**
 * Fila de la tabla de canciones. La fila entera lleva al detalle: los controles
 * que hacen de por sí otra cosa (copiar ISRC, permisos) detienen el clic.
 */
export function SongRow({
  song,
  showsIncome = false,
  showOwnerEarnings = false,
  onPermissions,
}: SongRowProps) {
  const navigate = useNavigate();
  const cover = song?.spotifyData?.album?.images?.[0]?.url;
  const split = hasAnySplit(song);
  const ownerSplitDone = hasOwnerSplit(song);
  const totalCollaborators = countTotalSplits(song);
  const collaboratorsWithSplit = countAssignedSplits(song);
  const coverage = {
    total: totalCollaborators,
    withSplits: collaboratorsWithSplit,
    percentage:
      totalCollaborators > 0
        ? Math.round((collaboratorsWithSplit / totalCollaborators) * 100)
        : 0,
    complete: totalCollaborators > 0 && collaboratorsWithSplit === totalCollaborators,
    derived: false,
  };
  const rawReleaseDate = getSongReleaseDate(song);
  const releaseDate = rawReleaseDate ? formatReleaseDate(rawReleaseDate) : null;
  const to = `/panel/song/${song._id}`;
  const myPercentage = viewerSplitPercentage(song);
  const isOwnerView = viewerOwnsSong(song);
  const canManageRowPermissions =
    isOwnerView ||
    (viewerIsLabelUser() &&
      Boolean(
        (
          song as SongItem & {
            canManagePermissions?: boolean;
            permissions?: { canManagePermissions?: boolean };
          }
        )?.canManagePermissions ??
          (song as SongItem & { permissions?: { canManagePermissions?: boolean } })?.permissions
            ?.canManagePermissions,
      ));
  const money =
    showsIncome && viewerOwnsSong(song)
      ? Number(song?.totalNetIncome ?? song?.netIncome ?? 0)
      : viewerAmount(song);

  return (
    <div
      onClick={() => navigate(to)}
      className={`${songsGrid(showOwnerEarnings)} group cursor-pointer px-5 py-3 transition-colors hover:bg-white/[0.04]`}
    >
      {/* Canción */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="h-11 w-11 flex-shrink-0 overflow-hidden rounded-xl">
          {cover ? (
            <img src={cover} alt={song.trackTitle} className="h-full w-full object-cover" />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center ${split ? "bg-white/[0.08]" : "bg-[#FF5C00]/[0.16]"}`}
            >
              <Music className={`h-4 w-4 ${split ? "text-white/50" : "text-[#FF8A3D]"}`} />
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link
            to={to}
            onClick={(e) => e.stopPropagation()}
            className="truncate text-[13.5px] font-semibold text-white transition-colors group-hover:text-[#FFB067]"
            title={song.trackTitle}
          >
            {song.trackTitle}
          </Link>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[11.5px] text-white/50">{song?.artistName ?? "—"}</span>
            {releaseDate && (
              <>
                <span className="text-[11px] text-white/40">·</span>
                <span
                  className="flex-shrink-0 whitespace-nowrap text-[11px] text-white/50"
                  title="Fecha de lanzamiento"
                >
                  {releaseDate}
                </span>
              </>
            )}
            {song?.isrc && (
              <>
                <span className="text-[11px] text-white/40">·</span>
                <span className="truncate text-[11px] text-white/50">{song.isrc}</span>
                <span onClick={(e) => e.stopPropagation()}>
                  <CopyButton
                    value={song.isrc}
                    title="Copiar ISRC"
                    className="!text-white/45 hover:!bg-white/10 hover:!text-[#FFB067]"
                  />
                </span>
              </>
            )}
            {(song?.albumCount ?? 0) > 1 && (
              <SongAlbumsBadge songId={song._id} count={song.albumCount ?? 0} />
            )}
          </span>
        </div>
      </div>

      {/* Estado */}
      <div className={visibility("status")}>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
          style={{ backgroundColor: split ? "rgba(69, 211, 154, 0.12)" : "rgba(255, 92, 0, 0.16)" }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: split ? "#45D39A" : "#FF8A3D" }}
          />
          <span
            className="text-[11.5px] font-semibold"
            style={{ color: split ? "#45D39A" : "#FF8A3D" }}
          >
            {split ? "Con split" : "Sin split"}
          </span>
        </span>
      </div>

      {/* Cobertura de splits */}
      <div className={`${visibility("coverage")} min-w-0`}>
        <SplitCoverageMeter
          coverage={coverage}
          emptyLabel="Sin colaboradores"
          completeLabel={
            totalCollaborators === 1 ? "Con split asignado" : `Los ${totalCollaborators} con split`
          }
          className="w-full"
          onGlass
        />
      </div>

      {/* Colaboradores */}
      <div className={visibility("collaborators")}>
        <span
          title={(song?.collaborators ?? []).map((person) => person.name).filter(Boolean).join(", ")}
          className="flex items-center gap-1.5 font-mono text-[13px] font-medium text-white"
        >
          <Users className="h-3.5 w-3.5 text-white/50" />
          {(song?.collaborators ?? []).length}
        </span>
      </div>

      {/* Streams */}
      <div className={`${visibility("streams")} items-center`}>
        <span className="text-[13px] font-medium text-white">
          {formatStreams(song?.totalStreams ?? 0)}
        </span>
      </div>

      {/* Ingresos */}
      <div className={visibility("income")}>
        <span className="font-mono text-[15px] text-[#45D39A]">
          {formatCurrency(money)}
        </span>
      </div>

      {/* Tu ganancia: solo para el owner y cuando la canción tiene split owner configurado */}
      {showOwnerEarnings && (
        <div className={visibility("ownerEarnings")}>
          {ownerSplitDone ? (
            <span className="font-mono text-[14px] text-[#FF8A3D]">
              {formatCurrency(Number(song?.ownerEarnings ?? 0) || 0)}
            </span>
          ) : (
            <span className="font-mono text-[14px] text-white/45">—</span>
          )}
        </div>
      )}

      {/* % · Sello */}
      <div className={`${visibility("percentage")} items-center gap-2`}>
        <span
          className={`text-[13px] font-semibold ${myPercentage !== null ? "text-white" : "text-white/50"}`}
        >
          {myPercentage !== null ? `${myPercentage}%` : "—"}
        </span>
      </div>

      {/* Sellos */}
      <div className={visibility("labels")}>
        <SongLabelsBadge labels={getSongLabels(song)} count={songLabelCount(song)} />
      </div>

      {/* Acciones: botón de permisos en lugar de split, ojo y flecha */}
      <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
        {canManageRowPermissions && onPermissions && (
          <button
            onClick={() => onPermissions(song)}
            title="Elegir qué ve cada colaborador y sello"
            aria-label={`Permisos de ${song.trackTitle}`}
            className="flex items-center gap-1.5 rounded-[15px] bg-white/[0.06] px-3 py-1.5 text-[11.5px] font-semibold text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70"
          >
            <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0" />
            Permisos
          </button>
        )}
      </div>
    </div>
  );
}
