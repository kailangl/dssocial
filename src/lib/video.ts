/**
 * Interpreta o endereço de vídeo cadastrado em `aulas.video_url` e devolve como ele
 * deve ser exibido. Aceita os formatos comuns do YouTube e do Vimeo (convertidos
 * para o endereço de incorporação), arquivos locais (`/videos/aula1.mp4`) e links
 * diretos HTTPS para arquivos de vídeo.
 *
 * O banco não é alterado: a conversão acontece apenas na hora de exibir.
 */
export type VideoSource =
  | { kind: "youtube"; src: string; id: string }
  | { kind: "vimeo"; src: string; id: string }
  | { kind: "embed"; src: string }
  | { kind: "file"; src: string }
  | { kind: "invalid"; reason: string };

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

/** Converte "90", "90s", "1m30s" ou "1h2m3s" em segundos. */
function parseStart(value: string | null): number | null {
  if (!value) return null;
  if (/^\d+s?$/.test(value)) return Number.parseInt(value, 10) || null;
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value);
  if (!match || !value) return null;
  const [, h = "0", m = "0", s = "0"] = match;
  const total = Number(h) * 3600 + Number(m) * 60 + Number(s);
  return total > 0 ? total : null;
}

function youtubeId(url: URL): string | null {
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") return parts[0] ?? null;
  if (!YOUTUBE_HOSTS.has(host)) return null;

  // youtube.com/watch?v=CODIGO
  if (parts[0] === "watch") return url.searchParams.get("v");
  // youtube.com/embed/CODIGO, /shorts/CODIGO, /live/CODIGO, /v/CODIGO
  if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) return parts[1] ?? null;
  return url.searchParams.get("v");
}

function isYoutubeHost(host: string) {
  return host === "youtu.be" || YOUTUBE_HOSTS.has(host);
}

export function resolveVideoSource(raw: string | null | undefined): VideoSource | null {
  const value = raw?.trim();
  if (!value) return null;

  // Caminho de arquivo servido pelo próprio site (ex.: /videos/aula1.mp4).
  if (value.startsWith("/") && !value.startsWith("//")) return { kind: "file", src: value };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { kind: "invalid", reason: "Endereço de vídeo inválido." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { kind: "invalid", reason: "Endereço de vídeo inválido." };
  }

  const host = url.hostname.toLowerCase();

  if (isYoutubeHost(host)) {
    const id = youtubeId(url);
    if (!id || !YOUTUBE_ID.test(id)) {
      return { kind: "invalid", reason: "Link do YouTube sem o código do vídeo." };
    }
    const start = parseStart(url.searchParams.get("t") ?? url.searchParams.get("start"));
    const params = new URLSearchParams({ rel: "0" });
    if (start) params.set("start", String(start));
    return { kind: "youtube", id, src: `https://www.youtube.com/embed/${id}?${params}` };
  }

  // vimeo.com/123456 ou player.vimeo.com/video/123456
  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname
      .split("/")
      .filter(Boolean)
      .find((part) => /^\d+$/.test(part));
    if (!id) return { kind: "invalid", reason: "Link do Vimeo sem o número do vídeo." };
    return { kind: "vimeo", id, src: `https://player.vimeo.com/video/${id}` };
  }

  // Outros players incorporáveis já em formato de "embed".
  if (/^player\./.test(host) || url.pathname.includes("/embed/")) {
    return { kind: "embed", src: url.href };
  }

  // Link direto para um arquivo de vídeo (mp4, webm...).
  return { kind: "file", src: url.href };
}
