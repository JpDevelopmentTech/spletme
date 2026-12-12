import { useMemo, useState } from "react";
import { MOCK_SPLIT_ALBUMS, MOCK_SPLIT_SONGS } from "@/constants/collaborator-split.mock";
import { evaluateSongFit, isSelectableFit } from "@/utils/collaboratorSplit.utils";
import type {
  CollaboratorSplitTerms,
  SongFit,
  SplitApplySummary,
  SplitCandidateAlbum,
  SplitStep,
} from "@/types/collaborator-split.types";

const EMPTY_TERMS: CollaboratorSplitTerms = {
  percentage: "",
  ownerRate: "",
  countriesType: "all",
  selectedCountries: [],
  platformsType: "all",
  selectedPlatforms: [],
};

/** Simula la llamada a la API mientras el flujo usa datos de prueba. */
const MOCK_APPLY_DELAY_MS = 900;

/**
 * Estado del flujo «Nuevo split» de un colaborador: los términos, la selección
 * de canciones y el paso en curso.
 *
 * La selección se guarda aunque luego no quepa: si la persona vuelve atrás y
 * baja el porcentaje, las canciones que había marcado vuelven a contar. Lo que
 * se aplica es siempre la intersección con lo que admite el porcentaje actual.
 */
export function useCollaboratorSplitDraft() {
  const [step, setStep] = useState<SplitStep>("terms");
  const [terms, setTerms] = useState<CollaboratorSplitTerms>(EMPTY_TERMS);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [applying, setApplying] = useState(false);
  const [summary, setSummary] = useState<SplitApplySummary | null>(null);

  const percentage = Number(terms.percentage || 0);
  const validPercentage = percentage > 0 && percentage <= 100;

  const fits = useMemo(() => {
    const map = new Map<string, SongFit>();
    MOCK_SPLIT_SONGS.forEach((song) => map.set(song.id, evaluateSongFit(song, percentage)));
    return map;
  }, [percentage]);

  const isSelectable = (id: string) => {
    const fit = fits.get(id);
    return fit ? isSelectableFit(fit) : false;
  };

  const applicable = MOCK_SPLIT_SONGS.filter((song) => selected.has(song.id) && isSelectable(song.id));
  const leftOut = selected.size - applicable.length;

  const updateTerms = <K extends keyof CollaboratorSplitTerms>(key: K, value: CollaboratorSplitTerms[K]) =>
    setTerms((prev) => ({ ...prev, [key]: value }));

  const toggleSong = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (isSelectable(id)) next.add(id);
      return next;
    });

  /** Marca o desmarca de golpe un grupo: si ya estaban todas las elegibles, las quita. */
  const toggleMany = (ids: string[]) => {
    const eligible = ids.filter(isSelectable);
    const allIn = eligible.length > 0 && eligible.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      eligible.forEach((id) => (allIn ? next.delete(id) : next.add(id)));
      return next;
    });
  };

  const toggleAlbum = (album: SplitCandidateAlbum) => toggleMany(album.songIds);

  const apply = () => {
    setApplying(true);
    window.setTimeout(() => {
      setSummary({
        total: applicable.length,
        added: applicable.filter((s) => fits.get(s.id)?.status === "adds").length,
        replaced: applicable.filter((s) => fits.get(s.id)?.status === "replaces").length,
      });
      setApplying(false);
      setStep("done");
    }, MOCK_APPLY_DELAY_MS);
  };

  return {
    step,
    setStep,
    terms,
    updateTerms,
    percentage,
    validPercentage,
    songs: MOCK_SPLIT_SONGS,
    albums: MOCK_SPLIT_ALBUMS,
    fits,
    selected,
    applicable,
    leftOut,
    toggleSong,
    toggleMany,
    toggleAlbum,
    clearSelection: () => setSelected(new Set()),
    applying,
    summary,
    apply,
  };
}

export type CollaboratorSplitDraft = ReturnType<typeof useCollaboratorSplitDraft>;
