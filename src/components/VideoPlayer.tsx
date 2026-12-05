import { useState } from "react";
import { AlertTriangle, PlayCircle, VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveVideoSource } from "@/lib/video";

export type VideoPlayerProps = {
  /**
   * Endereço do vídeo vindo do backend (`aulas.video_url`). Aceita YouTube em qualquer
   * formato comum (watch?v=, youtu.be, /embed/, /shorts/), Vimeo, arquivo local
   * (/videos/aula1.mp4) ou link HTTPS direto para um arquivo de vídeo.
   */
  videoUrl?: string | null;
  /** Imagem de capa exibida antes do play. */
  thumbnailUrl?: string | null;
  title: string;
  className?: string;
};

function VideoMessage({
  icon: Icon,
  title,
  description,
  tone = "muted",
  thumbnailUrl,
  lessonTitle,
}: {
  icon: typeof VideoOff;
  title: string;
  description: string;
  tone?: "muted" | "warning";
  thumbnailUrl?: string | null | undefined;
  lessonTitle: string;
}) {
  return (
    <>
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={`Capa da aula ${lessonTitle}`}
          loading="lazy"
          className="absolute inset-0 size-full object-cover opacity-30"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_55%),radial-gradient(circle_at_80%_90%,color-mix(in_oklab,var(--purple)_14%,transparent),transparent_50%)]" />
      )}
      <div
        role="status"
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center"
      >
        <span
          className={cn(
            "grid size-12 place-items-center rounded-xl",
            tone === "warning" ? "bg-warning/15 text-warning" : "bg-primary/12 text-primary-light",
          )}
        >
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
        <p className="text-sm font-semibold">{title}</p>
        <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
      </div>
    </>
  );
}

/**
 * Player reutilizável. Converte automaticamente links do YouTube/Vimeo para o
 * endereço de incorporação, reproduz arquivos de vídeo e mostra mensagens claras
 * quando a aula ainda não tem vídeo ou quando o vídeo não pode ser carregado.
 */
export function VideoPlayer({ videoUrl, thumbnailUrl, title, className }: VideoPlayerProps) {
  const source = resolveVideoSource(videoUrl);
  // Erro de carregamento do arquivo de vídeo; reinicia quando o endereço muda.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const frame = cn(
    "relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-surface-2",
    className,
  );

  if (!source) {
    return (
      <div className={frame}>
        <VideoMessage
          icon={VideoOff}
          title="Vídeo em breve"
          description="O vídeo desta aula será exibido aqui assim que for cadastrado pelo professor."
          thumbnailUrl={thumbnailUrl}
          lessonTitle={title}
        />
      </div>
    );
  }

  const unavailable =
    source.kind === "invalid" || (source.kind === "file" && failedSrc === source.src);

  if (unavailable) {
    return (
      <div className={frame}>
        <VideoMessage
          icon={AlertTriangle}
          tone="warning"
          title="Vídeo temporariamente indisponível"
          description="Não foi possível carregar o vídeo desta aula. O conteúdo escrito continua disponível abaixo; tente novamente mais tarde."
          thumbnailUrl={thumbnailUrl}
          lessonTitle={title}
        />
      </div>
    );
  }

  if (source.kind !== "file") {
    return (
      <div className={frame}>
        <iframe
          key={source.src}
          src={source.src}
          title={title}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
    );
  }

  return (
    <div className={cn(frame, "bg-black")}>
      <video
        key={source.src}
        src={source.src}
        poster={thumbnailUrl ?? undefined}
        controls
        preload="metadata"
        onError={() => setFailedSrc(source.src)}
        className="absolute inset-0 size-full bg-black object-contain"
      >
        <track kind="captions" />
      </video>
      <span className="pointer-events-none absolute bottom-3 left-3 hidden items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur sm:flex">
        <PlayCircle className="size-3.5" /> {title}
      </span>
    </div>
  );
}
