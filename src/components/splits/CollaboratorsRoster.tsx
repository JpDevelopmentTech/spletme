import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Search, Users, X } from "lucide-react";
import CollaboratorService from "@/services/collaborator";
import SearchService, { type SearchCollaboratorResult } from "@/services/search";
import useDebounce from "@/hooks/useDebounce";
import {
  avatarTextColor,
  collaboratorColor,
  initialsOf,
  personName,
} from "@/utils/collaborators.utils";

export interface RosterCollaborator {
  id: string;
  name: string;
  email: string;
  username?: string;
  songCount?: number;
}

/**
 * Elección hecha en el roster. `collaborator: null` vacía el formulario (volver a
 * pulsar al ya elegido); `seq` cambia en cada clic para que la misma persona se
 * pueda volver a aplicar.
 */
export interface RosterPick {
  collaborator: RosterCollaborator | null;
  seq: number;
}

interface CollaboratorsRosterProps {
  isOpen: boolean;
  /** Correos o IDs de colaboradores que ya pertenecen a la canción. */
  existingCollaborators: Array<{ id?: string; email?: string | null }>;
  /** Correo o código actualmente seleccionado en el formulario de invitación. */
  selectedValue: string;
  onSelect: (collaborator: RosterCollaborator) => void;
}

interface ApiMetricsCollaborator {
  userId?: string;
  id?: string;
  _id?: string;
  name?: string;
  username?: string;
  email?: string;
  songCount?: number;
}

const normalize = (value: string) => value.trim().toLocaleLowerCase("es");

const toRosterFromMetrics = (raw: ApiMetricsCollaborator): RosterCollaborator | null => {
  const id = String(raw.userId ?? raw.id ?? raw._id ?? "").trim();
  const email = String(raw.email ?? "").trim();
  if (!id && !email) return null;
  return {
    id: id || email,
    name: personName(raw),
    email,
    username: raw.username?.trim() || undefined,
    songCount: typeof raw.songCount === "number" ? raw.songCount : undefined,
  };
};

const toRosterFromSearch = (raw: SearchCollaboratorResult): RosterCollaborator | null => {
  const id = String(raw._id ?? "").trim();
  const email = String(raw.email ?? "").trim();
  if (!id && !email) return null;
  const fullName = [raw.name, raw.lastName].filter(Boolean).join(" ").trim();
  return {
    id: id || email,
    name: personName({ name: fullName, username: raw.username, email }),
    email,
    username: raw.username?.trim() || undefined,
  };
};

/**
 * Roster escroleable con los colaboradores de la plataforma y su propio buscador.
 *
 * Carga inicialmente los colaboradores conocidos del usuario desde `/collaborators/metrics`
 * y, al escribir en el buscador, filtra en local y consulta `/search` para encontrar
 * también colaboradores de toda la plataforma.
 */
export function CollaboratorsRoster({
  isOpen,
  existingCollaborators,
  selectedValue,
  onSelect,
}: CollaboratorsRosterProps) {
  const [baseList, setBaseList] = useState<RosterCollaborator[]>([]);
  const [remoteList, setRemoteList] = useState<RosterCollaborator[]>([]);
  const [loadingBase, setLoadingBase] = useState(false);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query.trim(), 280);
  const searchReqId = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    let alive = true;
    setLoadingBase(true);

    CollaboratorService.getMetrics()
      .then((res) => {
        if (!alive) return;
        const rawList = (res?.data?.collaborators ?? []) as ApiMetricsCollaborator[];
        const adapted = rawList
          .map(toRosterFromMetrics)
          .filter((item): item is RosterCollaborator => item !== null);
        setBaseList(adapted);
      })
      .catch(() => {
        if (alive) setBaseList([]);
      })
      .finally(() => {
        if (alive) setLoadingBase(false);
      });

    return () => {
      alive = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || debouncedQuery.length < 2) {
      setRemoteList([]);
      setSearchingRemote(false);
      return;
    }

    const reqId = ++searchReqId.current;
    setSearchingRemote(true);

    SearchService.globalSearch(debouncedQuery, 20)
      .then((res) => {
        if (reqId !== searchReqId.current) return;
        const adapted = (res.collaborators ?? [])
          .map(toRosterFromSearch)
          .filter((item): item is RosterCollaborator => item !== null);
        setRemoteList(adapted);
      })
      .catch(() => {
        if (reqId === searchReqId.current) setRemoteList([]);
      })
      .finally(() => {
        if (reqId === searchReqId.current) setSearchingRemote(false);
      });
  }, [isOpen, debouncedQuery]);

  const existingKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const c of existingCollaborators) {
      if (c.id) keys.add(normalize(c.id));
      if (c.email) keys.add(normalize(c.email));
    }
    return keys;
  }, [existingCollaborators]);

  const visible = useMemo(() => {
    const q = normalize(query);
    const filteredBase = q
      ? baseList.filter(
          (c) =>
            normalize(c.name).includes(q) ||
            normalize(c.email).includes(q) ||
            (c.username ? normalize(c.username).includes(q) : false) ||
            normalize(c.id).includes(q),
        )
      : baseList;

    if (debouncedQuery.length < 2 || remoteList.length === 0) {
      return filteredBase;
    }

    const seen = new Set<string>();
    const merged: RosterCollaborator[] = [];
    for (const item of [...filteredBase, ...remoteList]) {
      const key = item.email ? normalize(item.email) : normalize(item.id);
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
    return merged;
  }, [baseList, remoteList, query, debouncedQuery]);

  const normalizedSelected = normalize(selectedValue);
  const isBusy = loadingBase || searchingRemote;

  return (
    <aside
      aria-label="Roster de colaboradores"
      className="flex min-h-0 flex-1 flex-col gap-3 rounded-[20px] border border-white/[0.10] bg-white/[0.03] p-4 max-h-[340px] lg:max-h-none"
    >
      <div className="flex shrink-0 items-center justify-between gap-2">
        <span className="font-mono text-[9.5px] font-medium tracking-[1.2px] text-white/65">
          ROSTER DE COLABORADORES
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-white/75">
          {isBusy ? (
            <Loader2 className="h-3 w-3 animate-spin text-[#FF8A3D]" />
          ) : (
            <Users className="h-3 w-3 text-[#FF8A3D]" />
          )}
          {visible.length}
        </span>
      </div>

      <label className="relative flex shrink-0 items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-white/40" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre, correo o usuario…"
          aria-label="Buscar colaborador en el roster"
          className="w-full rounded-[14px] border border-white/[0.14] bg-white/[0.06] py-2.5 pl-10 pr-9 text-[12.5px] text-white placeholder:text-white/40 outline-none transition-colors focus:border-[#FF8A3D] focus:ring-[3px] focus:ring-[#FF5C00]/25"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpiar búsqueda"
            className="absolute right-2.5 grid h-6 w-6 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/[0.10] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </label>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {loadingBase && visible.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-10 text-[12px] text-white/55">
            <Loader2 className="h-4 w-4 animate-spin text-[#FF8A3D]" />
            Cargando colaboradores…
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-white/20 bg-white/[0.02] px-4 py-8 text-center text-[12px] leading-relaxed text-white/55">
            {query.trim()
              ? "No se encontraron colaboradores con esa búsqueda."
              : "Aún no hay colaboradores en tu roster. Invita al primero con el formulario."}
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {visible.map((collaborator, index) => {
              const bg = collaboratorColor(index);
              const fg = avatarTextColor(bg);
              const initials = initialsOf(collaborator.name) || "?";
              const alreadyInSong =
                existingKeys.has(normalize(collaborator.id)) ||
                (collaborator.email ? existingKeys.has(normalize(collaborator.email)) : false);
              const isSelected =
                !alreadyInSong &&
                normalizedSelected.length > 0 &&
                (normalizedSelected === normalize(collaborator.email) ||
                  normalizedSelected === normalize(collaborator.id));

              return (
                <li key={`${collaborator.id}-${collaborator.email}`}>
                  <button
                    type="button"
                    disabled={alreadyInSong}
                    onClick={() => onSelect(collaborator)}
                    className={`flex w-full items-center gap-3 rounded-[16px] border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00]/70 ${
                      alreadyInSong
                        ? "cursor-default border-white/[0.08] bg-white/[0.02] opacity-60"
                        : isSelected
                          ? "border-[#FF8A3D]/60 bg-[#FF5C00]/[0.14]"
                          : "border-white/[0.10] bg-white/[0.04] hover:border-white/[0.20] hover:bg-white/[0.08]"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: bg, color: fg }}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold"
                    >
                      {initials}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-medium text-white">
                        {collaborator.name}
                      </span>
                      <span className="block truncate text-[11px] text-white/55">
                        {collaborator.email || collaborator.username || collaborator.id}
                        {typeof collaborator.songCount === "number" && collaborator.songCount > 0
                          ? ` · ${collaborator.songCount} ${
                              collaborator.songCount === 1 ? "canción" : "canciones"
                            }`
                          : ""}
                      </span>
                    </span>

                    {alreadyInSong ? (
                      <span className="shrink-0 rounded-full bg-white/[0.08] px-2.5 py-1 text-[10.5px] font-medium text-white/60">
                        En la canción
                      </span>
                    ) : isSelected ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FF5C00]/[0.24] px-2.5 py-1 text-[10.5px] font-semibold text-[#FFB48A]">
                        <Check className="h-3 w-3" />
                        Elegido
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-white/[0.14] bg-white/[0.05] px-2.5 py-1 text-[10.5px] font-medium text-white/75">
                        Elegir
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
