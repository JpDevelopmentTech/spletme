import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ChevronDown, Tag } from "lucide-react";
import { useAnchoredPopover } from "@/hooks/useAnchoredPopover";
import { artisticLabelHref, customLabelHref } from "@/utils/music.utils";
import { SongLabelsList } from "./SongLabelsList";

interface SongLabelsIndicatorProps {
  artistic: string | null;
  custom: string[];
  customCount: number;
  /**
   * `cell`: celda «Sellos» de la tabla, compacta y sin «En» (la cabecera ya
   * dice qué es). `inline`: línea de identidad del detalle, junto a «En N álbumes».
   */
  variant: "cell" | "inline";
}

const PANEL_WIDTH = 300;

/**
 * En cuántos sellos está una canción, con la misma regla que el chip de
 * álbumes: si es uno, se nombra (y lleva a él); si son varios, un contador que
 * despliega cuáles. El sello cuenta aunque solo sea el del distribuidor,
 * porque la pregunta del usuario es «¿en qué sellos sale?», no «¿en cuántos
 * personalizados la metí?».
 *
 * El contador va en neutro como el de álbumes; el naranja queda para el icono
 * de sello, que en la fila ya significa sello.
 */
export function SongLabelsIndicator({ artistic, custom, customCount, variant }: SongLabelsIndicatorProps) {
  const { open, setOpen, position, triggerRef, panelRef } = useAnchoredPopover(PANEL_WIDTH);
  const total = customCount + (artistic ? 1 : 0);
  const cell = variant === "cell";

  if (total === 0) {
    return cell ? <span className="font-mono text-[14px] text-white/45" aria-label="Sin sello">—</span> : null;
  }

  // Uno solo: se puede nombrar, así que se nombra.
  const single = total === 1 ? (artistic ?? custom[0] ?? null) : null;
  if (single) {
    return (
      <Link
        to={artistic ? artisticLabelHref(single) : customLabelHref(single)}
        onClick={(e) => e.stopPropagation()}
        title={artistic ? `Sello del distribuidor: ${single}` : `Tu sello: ${single}`}
        className={`flex min-w-0 items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70 ${
          cell ? "rounded-md text-[12px] text-white/80 hover:text-[#FFB48A]" : "font-medium text-[#FF8A3D] hover:text-[#FFB48A]"
        }`}
      >
        <Tag className={`flex-shrink-0 ${cell ? "h-3 w-3 text-[#FF8A3D]" : "h-3.5 w-3.5"}`} />
        <span className={`truncate ${cell ? "" : "max-w-[200px]"}`}>{single}</span>
      </Link>
    );
  }

  const count = `${total} ${total === 1 ? "sello" : "sellos"}`;
  const text = cell ? count : `En ${count}`;

  return (
    // La fila entera navega al detalle: aquí el clic hace otra cosa y se queda.
    <span onClick={(e) => e.stopPropagation()} className="inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        className={`flex flex-shrink-0 items-center gap-1.5 rounded-full px-2.5 py-[5px] transition-[background-color,transform] duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70 active:scale-[0.97] ${open ? "bg-[#F7EDE6]/[0.92]" : "bg-white/[0.08] hover:bg-white/[0.14]"}`}
      >
        <Tag className={`h-3 w-3 ${open ? "text-[#EA580C]" : "text-[#FF8A3D]"}`} />
        <span
          className={`whitespace-nowrap font-semibold ${cell ? "text-[11.5px]" : "text-[12.5px]"} ${
            open ? "text-[#1C1D22]" : "text-white"
          }`}
        >
          {text}
        </span>
        <ChevronDown
          className={`h-[11px] w-[11px] transition-transform duration-150 ease-out motion-reduce:transition-none ${
            open ? "rotate-180 text-[#1C1D22]" : "text-white/70"
          }`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Sellos de esta canción"
            style={{
              position: "fixed",
              top: position?.top ?? -9999,
              left: position?.left ?? -9999,
              width: PANEL_WIDTH,
              visibility: position ? "visible" : "hidden",
              transformOrigin: position?.above ? "bottom left" : "top left",
            }}
            className={`glass-menu z-[9998] overflow-hidden rounded-[20px] ${position ? "popover-in" : ""}`}
          >
            <div className="flex flex-col gap-[3px] px-4 py-3.5">
              <p className="text-[13.5px] font-semibold text-white">Esta canción está en {count}</p>
              <p className="text-[11px] text-white/50">
                {artistic && customCount > 0
                  ? "El de su distribuidor y los tuyos que lo agrupan"
                  : artistic
                    ? "El de su distribuidor"
                    : "Tus sellos que la incluyen"}
              </p>
            </div>
            <div className="h-px bg-white/[0.09]" />
            <SongLabelsList
              artistic={artistic}
              custom={custom}
              customCount={customCount}
              onNavigate={() => setOpen(false)}
            />
          </div>,
          document.body,
        )}
    </span>
  );
}
