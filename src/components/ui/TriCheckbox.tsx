import { useEffect, useRef } from "react";
import { Check, Minus } from "lucide-react";

interface TriCheckboxProps {
  checked: boolean;
  /** Parte del grupo marcada: se dibuja con un guion y se anuncia como «mixto». */
  indeterminate?: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
  /** Oculta la etiqueta: el texto visible lo pone la fila que envuelve la casilla. */
  hideLabel?: boolean;
}

/**
 * Casilla de vidrio con tres estados. Debajo hay un `<input type="checkbox">`
 * real, así que el teclado, el lector de pantalla y el clic en la etiqueta
 * funcionan sin código extra; lo propio es solo el dibujo.
 */
export function TriCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  onChange,
  label,
  hideLabel = true,
}: TriCheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate && !checked;
  }, [indeterminate, checked]);

  const on = checked || indeterminate;

  return (
    <span className="relative inline-flex flex-shrink-0">
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={hideLabel ? label : undefined}
        className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className={`flex h-[18px] w-[18px] items-center justify-center rounded-[6px] border transition-[background-color,border-color,transform] duration-150 ease-out peer-focus-visible:ring-2 peer-focus-visible:ring-[#FF5C00]/70 peer-active:scale-[0.92] peer-disabled:opacity-40 ${
          on ? "border-[#FF8A3D] bg-[#FF5C00]" : "border-white/[0.28] bg-white/[0.06]"
        }`}
      >
        {checked ? (
          <Check className="h-3 w-3 text-white" strokeWidth={3} />
        ) : indeterminate ? (
          <Minus className="h-3 w-3 text-white" strokeWidth={3} />
        ) : null}
      </span>
      {!hideLabel && <span className="sr-only">{label}</span>}
    </span>
  );
}
