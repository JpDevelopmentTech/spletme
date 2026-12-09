const RECONNECT_BASE_MS = 2_000;
const RECONNECT_MAX_MS = 30_000;

type StreamHandlers = {
  /** Llega un evento del servidor (nueva solicitud, solicitud resuelta, permisos revocados). */
  onEvent: () => void;
  /** La conexión se (re)estableció: conviene sincronizar por si se perdió algún evento. */
  onOpen?: () => void;
};

function getToken(): string {
  const raw = (localStorage.getItem("token") ?? "").trim();
  return raw.replace(/^Bearer\s+/i, "").trim();
}

/**
 * Conexión SSE a las notificaciones de permisos. Se usa `fetch` en lugar de `EventSource`
 * porque este último no permite enviar el header Authorization. Reconecta con backoff.
 * Devuelve la función para cerrar la conexión.
 */
export function connectPermissionsStream({ onEvent, onOpen }: StreamHandlers): () => void {
  const controller = new AbortController();
  let attempts = 0;

  const run = async () => {
    while (!controller.signal.aborted) {
      const token = getToken();
      if (!token) return;

      try {
        const response = await fetch(
          `${import.meta.env.VITE_URL_API}/api/v1/permissions/requests/stream`,
          {
            headers: { Authorization: `Bearer ${token}`, Accept: "text/event-stream" },
            signal: controller.signal,
          },
        );
        // Sesión inválida: no tiene sentido reintentar; el resto de la app gestiona el logout.
        if (response.status === 401 || !response.ok || !response.body) {
          if (response.status === 401) return;
          throw new Error(`stream ${response.status}`);
        }

        attempts = 0;
        onOpen?.();

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += value;
          const frames = buffer.split("\n\n");
          buffer = frames.pop() ?? "";
          // Los comentarios (": ping") son solo keep-alive; únicamente cuentan los frames con `event:`.
          if (frames.some((frame) => frame.includes("event:"))) onEvent();
        }
      } catch {
        if (controller.signal.aborted) return;
      }

      attempts += 1;
      const delay = Math.min(RECONNECT_BASE_MS * 2 ** (attempts - 1), RECONNECT_MAX_MS);
      await new Promise((resolve) => window.setTimeout(resolve, delay));
    }
  };

  void run();
  return () => controller.abort();
}
