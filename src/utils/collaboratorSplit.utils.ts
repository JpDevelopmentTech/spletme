import type { SongFit, SplitCandidateSong } from "@/types/collaborator-split.types";

/**
 * Qué pasa en una canción si se le aplica a la persona un split de `percentage`.
 * Entre todos los colaboradores no se puede pasar del 100 %, así que lo libre
 * es lo que no se llevan los demás (su split actual, si lo tiene, se sustituye).
 */
export function evaluateSongFit(song: SplitCandidateSong, percentage: number): SongFit {
  const available = Math.max(0, 100 - song.othersPercentage);
  if (!song.ownerSplitReady) return { status: "blocked", available };
  if (percentage > available) return { status: "overflow", available };
  if (song.currentPercentage !== null) return { status: "replaces", available };
  if (!song.isCollaborator) return { status: "adds", available };
  return { status: "fits", available };
}

/** Si la canción puede recibir el split con ese porcentaje. */
export const isSelectableFit = (fit: SongFit): boolean =>
  fit.status !== "blocked" && fit.status !== "overflow";

/** Minúsculas y sin tildes, para que «cancion» encuentre «Canción». */
export const normalizeSearch = (value: string): string =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Formatea un porcentaje sin decimales sobrantes: 25 → «25 %», 12.5 → «12,5 %». */
export const formatSplitPercentage = (value: number): string =>
  `${value.toLocaleString("es-CO", { maximumFractionDigits: 2 })} %`;
