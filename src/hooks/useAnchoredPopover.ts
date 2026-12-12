import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const GAP = 8;

interface AnchoredPosition {
  top: number;
  left: number;
  /** Si el panel se abrió hacia arriba por falta de sitio debajo. */
  above: boolean;
}

/**
 * Panel flotante anclado a un botón, en posición fija para poder ir en un
 * portal: las tablas viven dentro de un `overflow-hidden` y un panel absoluto
 * quedaría recortado en las últimas filas.
 *
 * Se cierra con Escape o con un clic fuera, y sigue a su botón si la página se
 * desplaza. Abre hacia arriba cuando debajo no cabe.
 */
export function useAnchoredPopover(panelWidth: number, estimatedHeight = 220) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<AnchoredPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const height = panelRef.current?.offsetHeight ?? estimatedHeight;
    const fitsBelow = rect.bottom + GAP + height <= window.innerHeight;
    setPosition({
      top: fitsBelow ? rect.bottom + GAP : Math.max(GAP, rect.top - GAP - height),
      left: Math.min(Math.max(GAP, rect.left), window.innerWidth - panelWidth - GAP),
      above: !fitsBelow,
    });
  }, [panelWidth, estimatedHeight]);

  useLayoutEffect(() => {
    if (open) place();
    else setPosition(null);
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  return { open, setOpen, position, triggerRef, panelRef };
}
