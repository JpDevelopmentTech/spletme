import type { SelectOption } from "@/types/select.types";
import type { SplitCandidateAlbum, SplitCandidateSong } from "@/types/collaborator-split.types";

/**
 * DATOS DE PRUEBA del flujo «Nuevo split» de Colaboradores. Solo sirven para
 * ver la interfaz: títulos, artistas y porcentajes son inventados. Se sustituyen
 * por el catálogo real del owner cuando se conecte la API.
 */

type SongSeed = [
  id: string,
  title: string,
  others: number,
  current: number | null,
  isCollaborator: boolean,
  ownerReady: boolean,
];

const song = (
  [id, title, others, current, isCollaborator, ownerReady]: SongSeed,
  artist: string,
  albumId: string | null,
): SplitCandidateSong => ({
  id,
  title,
  artist,
  albumId,
  coverUrl: null,
  othersPercentage: others,
  currentPercentage: current,
  isCollaborator,
  ownerSplitReady: ownerReady,
});

const ALBUM_SEEDS: { album: Omit<SplitCandidateAlbum, "songIds">; songs: SongSeed[] }[] = [
  {
    album: { id: "alb-marea", title: "Marea baja", artist: "Luna Ámbar", year: 2026 },
    songs: [
      ["s-01", "Faro apagado", 20, null, true, true],
      ["s-02", "Sal en los dedos", 35, 10, true, true],
      ["s-03", "Corriente fría", 10, null, false, true],
      ["s-04", "Puerto de noche", 70, null, false, true],
      ["s-05", "Marea baja", 25, null, true, true],
      ["s-06", "Última ola", 0, null, false, false],
    ],
  },
  {
    album: { id: "alb-cobre", title: "Cobre", artist: "Los Faros del Sur", year: 2025 },
    songs: [
      ["s-07", "Cobre", 40, 15, true, true],
      ["s-08", "Hilo rojo", 30, null, true, true],
      ["s-09", "Tierra mojada", 55, null, false, true],
      ["s-10", "Domingo lento", 15, null, false, true],
    ],
  },
  {
    album: { id: "alb-neon", title: "Neón de madrugada", artist: "Vera Kali", year: 2024 },
    songs: [
      ["s-11", "Neón", 0, null, false, true],
      ["s-12", "Taxi 3 a. m.", 45, null, true, true],
      ["s-13", "Afterhours", 85, null, false, true],
      ["s-14", "Luz de semáforo", 20, 20, true, true],
      ["s-15", "Amanecer en la 26", 10, null, false, true],
    ],
  },
];

const SINGLE_SEEDS: { artist: string; seed: SongSeed }[] = [
  { artist: "Luna Ámbar", seed: ["s-16", "Agosto", 30, null, true, true] },
  { artist: "Vera Kali", seed: ["s-17", "Ciudad de papel", 60, null, false, true] },
  { artist: "Los Faros del Sur", seed: ["s-18", "Bruma", 0, null, false, false] },
  { artist: "Luna Ámbar", seed: ["s-19", "Casa vacía", 5, null, false, true] },
];

export const MOCK_SPLIT_ALBUMS: SplitCandidateAlbum[] = ALBUM_SEEDS.map(({ album, songs }) => ({
  ...album,
  songIds: songs.map(([id]) => id),
}));

export const MOCK_SPLIT_SONGS: SplitCandidateSong[] = [
  ...ALBUM_SEEDS.flatMap(({ album, songs }) => songs.map((seed) => song(seed, album.artist, album.id))),
  ...SINGLE_SEEDS.map(({ artist, seed }) => song(seed, artist, null)),
];

export const MOCK_SPLIT_COUNTRIES: SelectOption[] = [
  { value: "CO", label: "Colombia" },
  { value: "MX", label: "México" },
  { value: "US", label: "Estados Unidos" },
  { value: "ES", label: "España" },
  { value: "AR", label: "Argentina" },
];

export const MOCK_SPLIT_PLATFORMS: SelectOption[] = [
  { value: "spotify", label: "Spotify" },
  { value: "apple", label: "Apple Music" },
  { value: "youtube", label: "YouTube Music" },
  { value: "amazon", label: "Amazon Music" },
  { value: "deezer", label: "Deezer" },
];

/** Degradados de la app para las portadas que no llegan de Spotify. */
export const SPLIT_COVER_FALLBACKS = [
  "linear-gradient(135deg, #FFB067, #8A2A0E)",
  "linear-gradient(135deg, #E88FA5, #3A1420)",
  "linear-gradient(135deg, #FF5C00, #2A0E05)",
  "linear-gradient(135deg, #F7EDE6, #8A6A55)",
  "linear-gradient(135deg, #FA8CA6, #591A0A)",
];
