import type { ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Panel } from "./ui-kit";
import { errorMessage } from "@/lib/format";

/** Estados padrão de carregamento e erro para telas que consultam a API. */
export function LoadingState({ label = "Carregando..." }: { label?: string }) {
  return (
    <Panel className="flex items-center justify-center gap-3 py-12 text-sm text-muted-foreground">
      <Loader2 className="size-5 animate-spin" /> {label}
    </Panel>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Panel className="space-y-3 py-10 text-center">
      <AlertTriangle className="mx-auto size-6 text-destructive" strokeWidth={1.75} />
      <p className="text-sm font-medium">Não foi possível carregar os dados</p>
      <p className="text-sm text-muted-foreground">{errorMessage(error)}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-xl border border-border px-4 py-2 text-xs font-semibold transition-colors hover:border-primary/50 hover:text-primary-light"
        >
          Tentar novamente
        </button>
      ) : null}
    </Panel>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Panel className="py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      {children ? <p className="mt-1 text-sm text-muted-foreground">{children}</p> : null}
    </Panel>
  );
}
