import type { SelectOption } from "./select.types";

/**
 * Tipos del flujo «Nuevo split» que se abre desde Colaboradores: primero se
 * define el split de la persona y después se eligen las canciones (o álbumes
 * enteros) en las que se aplica.
 */

/** Canción candidata a recibir el split, con lo que ya está repartido en ella. */
export interface SplitCandidateSong {
  id: string;
  title: string;
  artist: string;
  albumId: string | null;
  coverUrl: string | null;
  /** Porcentaje que ya tienen los demás colaboradores, sin contar a esta persona. */
  othersPercentage: number;
  /** Split que la persona ya tiene en la canción; `null` si no tiene. */
  currentPercentage: number | null;
  /** Si la persona ya figura como colaboradora en la canción. */
  isCollaborator: boolean;
  /** Sin split del owner la canción no admite reparto. */
  ownerSplitReady: boolean;
}

export interface SplitCandidateAlbum {
  id: string;
  title: string;
  artist: string;
  year: number;
  songIds: string[];
}

/**
 * Qué pasa en una canción si se aplica el split:
 * - `fits`: entra tal cual.
 * - `adds`: entra y además suma a la persona como colaboradora.
 * - `replaces`: ya tenía split y se sustituye.
 * - `overflow`: no cabe, porque los demás ya se llevan demasiado.
 * - `blocked`: la canción todavía no admite reparto.
 */
export type SongFitStatus = "fits" | "adds" | "replaces" | "overflow" | "blocked";

export interface SongFit {
  status: SongFitStatus;
  /** Lo que queda libre para esta persona en la canción. */
  available: number;
}

export type SplitStep = "terms" | "songs" | "done";
export type SplitPickerTab = "songs" | "albums";
export type SplitScopeType = "all" | "except" | "only";

/** Términos del split, iguales en todas las canciones elegidas. */
export interface CollaboratorSplitTerms {
  percentage: string;
  /** Retención del owner con esta persona; vacío = la de su split. */
  ownerRate: string;
  countriesType: SplitScopeType;
  selectedCountries: SelectOption[];
  platformsType: SplitScopeType;
  selectedPlatforms: SelectOption[];
}

/** Resumen de lo aplicado, para el paso final. */
export interface SplitApplySummary {
  total: number;
  added: number;
  replaced: number;
}
