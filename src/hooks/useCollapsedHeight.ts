import { useLayoutEffect, useState } from "react";

/**
 * Mide el alto de un elemento mientras está contraído y lo devuelve para
 * fijarlo como tope al expandirlo. Así una lista que despliega más elementos
 * conserva el alto de la tarjeta y el resto se recorre con scroll.
 *
 * El ref es de callback porque la lista no existe mientras el panel carga, y
 * se observa con ResizeObserver porque el alto contraído cambia cuando llegan
 * datos nuevos (otros filtros), no solo al alternar `expanded`.
 */
export function useCollapsedHeight<T extends HTMLElement>(expanded: boolean) {
  const [element, setElement] = useState<T | null>(null);
  const [height, setHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (expanded || !element) return;
    setHeight(element.offsetHeight);
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, element]);

  return { ref: setElement, maxHeight: expanded && height !== null ? height : undefined };
}
