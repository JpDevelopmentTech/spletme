import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FieldLabel, Scope } from "@/components/splits/bulkSplitPieces";
import { MOCK_SPLIT_COUNTRIES, MOCK_SPLIT_PLATFORMS } from "@/constants/collaborator-split.mock";
import type { CollaboratorSplitDraft } from "@/hooks/useCollaboratorSplitDraft";
import { PercentField } from "./PercentField";

interface SplitTermsStepProps {
  draft: CollaboratorSplitDraft;
  name: string;
  showOwnerContext: boolean;
}

const MARKS = ["0 %", "25 %", "50 %", "75 %", "100 %"];

/**
 * Paso 1: el split en sí, igual en todas las canciones donde se aplique. Va
 * antes de elegir canciones porque con el porcentaje decidido el paso 2 puede
 * decir, fila por fila, dónde cabe y dónde no.
 *
 * Países y plataformas quedan plegados: casi siempre se cobra en todos, y
 * abrirlos de entrada alarga el paso para el caso raro.
 */
export function SplitTermsStep({ draft, name, showOwnerContext }: SplitTermsStepProps) {
  const { terms, updateTerms, percentage } = draft;
  const restricted = terms.countriesType !== "all" || terms.platformsType !== "all";
  const [scopeOpen, setScopeOpen] = useState(restricted);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <FieldLabel>SU PORCENTAJE *</FieldLabel>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <PercentField
            value={terms.percentage}
            onChange={(value) => updateTerms("percentage", value)}
            placeholder="0"
            label={`Porcentaje de ${name}`}
            active={draft.validPercentage}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Number.isFinite(percentage) ? percentage : 0}
              onChange={(e) => updateTerms("percentage", e.target.value)}
              aria-label="Ajustar porcentaje"
              className="w-full accent-[#FF5C00]"
            />
            <span className="flex justify-between font-mono text-[9.5px] text-white/50">
              {MARKS.map((mark) => (
                <span key={mark}>{mark}</span>
              ))}
            </span>
          </span>
        </div>
        <p className="text-[11.5px] leading-relaxed text-white/60">
          El mismo en cada canción que elijas. Entre todos los colaboradores de una canción no se puede pasar
          del 100 %: en el siguiente paso verás en cuáles cabe.
        </p>
      </div>

      {showOwnerContext && (
        <div className="flex flex-col gap-2.5">
          <FieldLabel>TU RETENCIÓN CON {name.toUpperCase()}</FieldLabel>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <PercentField
              value={terms.ownerRate}
              onChange={(value) => updateTerms("ownerRate", value)}
              placeholder="La tuya"
              label={`Retención del owner para ${name}`}
              active={terms.ownerRate.trim() !== ""}
            />
            <p className="min-w-0 flex-1 text-[11.5px] leading-relaxed text-white/60">
              {terms.ownerRate.trim() === ""
                ? "Vacío: le aplicas tu porcentaje de owner, el mismo que a todos. Rellénalo solo si con esta persona pactaste otro."
                : "De la parte que le toque en cada canción, te quedas ese porcentaje y el resto es suyo."}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-white/[0.09] pt-4">
        <button
          type="button"
          onClick={() => setScopeOpen((open) => !open)}
          aria-expanded={scopeOpen}
          className="flex items-center justify-between gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70"
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-white">Dónde cobra</span>
            <span className="text-[11.5px] text-white/60">
              {restricted ? "Con límites por país o plataforma" : "En todos los países y plataformas"}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-white/65 transition-transform duration-150 ease-out motion-reduce:transition-none ${scopeOpen ? "rotate-180" : ""}`}
          />
        </button>

        {scopeOpen && (
          <div className="grid gap-5 md:grid-cols-2">
            <Scope
              label="PAÍSES"
              type={terms.countriesType}
              onTypeChange={(value) => updateTerms("countriesType", value)}
              options={MOCK_SPLIT_COUNTRIES}
              selected={terms.selectedCountries}
              onSelectedChange={(value) => updateTerms("selectedCountries", value)}
              loading={false}
              allLabel="Cobra en todos los países"
              placeholder="Añadir país…"
            />
            <Scope
              label="PLATAFORMAS"
              type={terms.platformsType}
              onTypeChange={(value) => updateTerms("platformsType", value)}
              options={MOCK_SPLIT_PLATFORMS}
              selected={terms.selectedPlatforms}
              onSelectedChange={(value) => updateTerms("selectedPlatforms", value)}
              loading={false}
              allLabel="Cobra en todas las plataformas"
              placeholder="Añadir plataforma…"
            />
          </div>
        )}
      </div>
    </div>
  );
}
