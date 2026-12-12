import { Link } from "react-router-dom";
import { ChevronRight, Tag, Tags } from "lucide-react";
import { artisticLabelHref, customLabelHref } from "@/utils/music.utils";

interface SongLabelsListProps {
  artistic: string | null;
  custom: string[];
  /** Personalizados que cuenta el listado aunque no lleguen sus nombres. */
  customCount: number;
  onNavigate: () => void;
}

/**
 * Los sellos de una canción en dos grupos, porque no pesan igual: el del
 * distribuidor llega en el reporte y no se elige; los tuyos la incluyen porque
 * agrupan a ese sello. Decirlo evita buscar cómo «quitar» la canción de un
 * sello personalizado, que no se hace desde la canción.
 */
export function SongLabelsList({ artistic, custom, customCount, onNavigate }: SongLabelsListProps) {
  const missingNames = customCount > 0 && custom.length === 0;

  return (
    <div className="flex max-h-[280px] flex-col gap-3 overflow-y-auto p-2 pb-2.5">
      {artistic && (
        <section className="flex flex-col gap-1">
          <GroupLabel>DE SU DISTRIBUIDOR</GroupLabel>
          <LabelLink to={artisticLabelHref(artistic)} name={artistic} icon="artistic" onNavigate={onNavigate} />
        </section>
      )}

      {customCount > 0 && (
        <section className="flex flex-col gap-1">
          <GroupLabel>{artistic ? "TUS SELLOS QUE LO AGRUPAN" : "TUS SELLOS"}</GroupLabel>
          {missingNames ? (
            <p className="px-2.5 py-1.5 text-[11.5px] text-white/60">No llegaron los nombres de estos sellos.</p>
          ) : (
            <ul className="flex flex-col">
              {custom.map((name) => (
                <li key={name}>
                  <LabelLink to={customLabelHref(name)} name={name} icon="custom" onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="truncate px-2.5 pt-1 font-mono text-[9.5px] font-medium tracking-[1.2px] text-white/50">
      {children}
    </span>
  );
}

function LabelLink({
  to,
  name,
  icon,
  onNavigate,
}: {
  to: string;
  name: string;
  icon: "artistic" | "custom";
  onNavigate: () => void;
}) {
  const Icon = icon === "artistic" ? Tag : Tags;
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className="group/label flex min-h-[40px] items-center gap-2.5 rounded-[12px] px-2.5 transition-colors hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70"
    >
      <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[9px] bg-[#FF5C00]/[0.14]">
        <Icon className="h-3.5 w-3.5 text-[#FF8A3D]" />
      </span>
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-white" title={name}>
        {name}
      </span>
      <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-white/40 transition-transform duration-150 ease-out group-hover/label:translate-x-0.5 group-hover/label:text-white/70" />
    </Link>
  );
}
