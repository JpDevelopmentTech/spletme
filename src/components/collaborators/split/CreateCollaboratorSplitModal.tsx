import { ArrowRight, Loader2, Split } from "lucide-react";
import { ModalShell, PrimaryButton, SecondaryButton } from "@/components/ui/ModalShell";
import { useCollaboratorSplitDraft } from "@/hooks/useCollaboratorSplitDraft";
import { avatarTextColor } from "@/utils/collaborators.utils";
import { formatSplitPercentage } from "@/utils/collaboratorSplit.utils";
import type { Collaborator } from "@/types";
import { SplitStepIndicator } from "./SplitStepIndicator";
import { SplitTermsStep } from "./SplitTermsStep";
import { SongPickerStep } from "./SongPickerStep";
import { SplitAppliedStep } from "./SplitAppliedStep";

interface CreateCollaboratorSplitModalProps {
  collaborator: Collaborator;
  color: string;
  /** Si quien reparte es el dueño: solo entonces se habla de su split y su retención. */
  showOwnerContext: boolean;
  onClose: () => void;
}

/**
 * «Nuevo split» desde Colaboradores: se parte de la persona y se decide en qué
 * canciones cobra. Es el camino inverso al split masivo de un álbum, que parte
 * de las canciones y elige a la persona.
 *
 * DATOS DE PRUEBA: el catálogo y el «aplicar» son simulados
 * (`constants/collaborator-split.mock.ts`). Falta conectarlo a la API.
 */
export function CreateCollaboratorSplitModal({
  collaborator,
  color,
  showOwnerContext,
  onClose,
}: CreateCollaboratorSplitModalProps) {
  const draft = useCollaboratorSplitDraft();
  const { step, setStep, applicable, leftOut, applying, summary, percentage } = draft;
  const count = applicable.length;
  const songs = (n: number) => `${n} ${n === 1 ? "canción" : "canciones"}`;

  const footer =
    step === "done" ? (
      <>
        <span className="flex-1" />
        <PrimaryButton onClick={onClose}>Hecho</PrimaryButton>
      </>
    ) : step === "terms" ? (
      <>
        <span className="flex-1" />
        <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
        <PrimaryButton
          onClick={() => setStep("songs")}
          disabled={!draft.validPercentage}
          icon={<ArrowRight className="h-[15px] w-[15px]" />}
        >
          Elegir canciones
        </PrimaryButton>
      </>
    ) : (
      <>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[12.5px] font-semibold text-white" aria-live="polite">
            {count === 0 ? "Ninguna canción marcada" : `${songs(count)} con el ${formatSplitPercentage(percentage)}`}
          </span>
          {leftOut > 0 && (
            <span className="text-[11px] text-[#FFB48A]">
              {leftOut} {leftOut === 1 ? "marcada no cabe" : "marcadas no caben"} con este porcentaje y no se incluyen
            </span>
          )}
        </span>
        <SecondaryButton onClick={() => setStep("terms")} disabled={applying}>
          Atrás
        </SecondaryButton>
        <PrimaryButton
          onClick={draft.apply}
          disabled={count === 0 || applying}
          icon={applying ? <Loader2 className="h-[15px] w-[15px] animate-spin" /> : <Split className="h-[15px] w-[15px]" />}
        >
          {applying ? "Aplicando…" : count === 0 ? "Marca alguna canción" : `Aplicar a ${songs(count)}`}
        </PrimaryButton>
      </>
    );

  return (
    <ModalShell
      title={step === "done" ? "Split aplicado" : `Nuevo split para ${collaborator.name}`}
      subtitle={
        step === "terms"
          ? "Primero cuánto le toca; después, en qué canciones."
          : step === "songs"
            ? `Su split: ${formatSplitPercentage(percentage)}. Elige canciones sueltas o álbumes enteros.`
            : undefined
      }
      width="xl"
      onGlass
      locked={applying}
      onClose={onClose}
      logo={
        <span
          aria-hidden="true"
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full font-display text-[14px] font-semibold"
          style={{ backgroundColor: color, color: avatarTextColor(color) }}
        >
          {collaborator.initials}
        </span>
      }
      footer={footer}
    >
      {step !== "done" && <SplitStepIndicator step={step} />}
      <div key={step} className="split-step-in">
        {step === "terms" ? (
          <SplitTermsStep draft={draft} name={collaborator.name} showOwnerContext={showOwnerContext} />
        ) : step === "songs" ? (
          <SongPickerStep draft={draft} showOwnerContext={showOwnerContext} />
        ) : (
          summary && <SplitAppliedStep summary={summary} percentage={percentage} name={collaborator.name} />
        )}
      </div>
    </ModalShell>
  );
}
