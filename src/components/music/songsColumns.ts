import type { SortBy } from "@/types/music.types";

/**
 * Columnas de la tabla de canciones. Las comparten la cabecera, `SongRow` y el
 * esqueleto de carga, para que los anchos no se desincronicen.
 *
 * La rejilla es fluida: la columna de la canción absorbe el ancho sobrante y las
 * de datos mantienen su tamaño. Las columnas ocultas (`display: none`) no ocupan
 * celda, así que cada breakpoint declara solo las que se ven:
 * móvil = canción + ingresos + acciones; md suma streams; lg, todas.
 *
 * La columna de acciones es más ancha en `lg` porque ahí el botón de split
 * enseña su texto; por debajo se queda en el icono y ocupa menos.
 */
const GRID_BASE =
  "grid items-center gap-3.5 grid-cols-[minmax(0,1fr)_120px_108px] " +
  "md:grid-cols-[minmax(0,1fr)_104px_120px_108px] ";

/**
 * Rejilla de canciones. La columna de «Tu ganancia» solo existe para el owner
 * en `lg`, al lado de «Ingresos», para que los demás usuarios no dejen un hueco.
 */
export const songsGrid = (showOwnerEarnings: boolean): string =>
  GRID_BASE +
  (showOwnerEarnings
    ? "lg:grid-cols-[minmax(150px,1fr)_112px_148px_96px_104px_120px_112px_120px_120px_112px]"
    : "lg:grid-cols-[minmax(150px,1fr)_112px_148px_96px_104px_120px_120px_120px_112px]");

export interface SongColumn {
  key: string;
  label: string;
  /** Clases de visibilidad por breakpoint; deben coincidir con `songsGrid`. */
  visibility: string;
  sortKeys?: SortBy[];
  /** Columna exclusiva del owner: no se enseña a ningún otro usuario. */
  ownerOnly?: boolean;
}

export const SONG_COLUMNS: SongColumn[] = [
  { key: "status", label: "ESTADO", visibility: "hidden lg:flex" },
  { key: "coverage", label: "COBERTURA DE SPLITS", visibility: "hidden lg:flex" },
  {
    key: "collaborators",
    label: "COLABS",
    visibility: "hidden lg:flex",
    sortKeys: ["collaborators_desc"],
  },
  { key: "streams", label: "STREAMS", visibility: "hidden md:flex", sortKeys: ["streams"] },
  { key: "income", label: "INGRESOS", visibility: "flex", sortKeys: ["revenue"] },
  { key: "ownerEarnings", label: "TU GANANCIA", visibility: "hidden lg:flex", ownerOnly: true },
  {
    key: "percentage",
    label: "% · SELLO",
    visibility: "hidden lg:flex",
    sortKeys: ["percentage_desc", "percentage_asc"],
  },
  { key: "labels", label: "SELLOS", visibility: "hidden lg:flex" },
];

export const songColumns = (showOwnerEarnings: boolean): SongColumn[] =>
  SONG_COLUMNS.filter((column) => showOwnerEarnings || !column.ownerOnly);

/** Criterios que ordenan de mayor a menor; el resto se dibujan ascendentes. */
const DESCENDING: SortBy[] = [
  "revenue",
  "streams",
  "percentage_desc",
  "collaborators_desc",
  "date_desc",
  "title_desc",
];

export function isDescending(sortBy: SortBy): boolean {
  return DESCENDING.includes(sortBy);
}
