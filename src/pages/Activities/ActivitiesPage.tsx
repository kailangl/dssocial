import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, ClipboardCheck, Clock, PenLine, Send } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/QueryState";
import { IconBadge, Panel, ProgressBar, SectionTitle, StatCard } from "@/components/ui-kit";
import { categoryIcon, errorMessage, formatDate, parseDate } from "@/lib/format";
import { queryKeys, useActivities } from "@/lib/queries";
import { activityService } from "@/services/activityService";
import type { ActivityItem, ActivityStatus } from "@/types";

const filters: ("Todas" | ActivityStatus)[] = ["Todas", "Pendente", "Entregue", "Avaliada"];
const filterLabels: Record<string, string> = {
  Todas: "Todas",
  Pendente: "Pendentes",
  Entregue: "Entregues",
  Avaliada: "Avaliadas",
};

const tone = (status: ActivityStatus) =>
  status === "Avaliada"
    ? "bg-success/12 text-success"
    : status === "Entregue"
      ? "bg-primary/12 text-primary-light"
      : "bg-warning/12 text-warning";

export function ActivitiesPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todas");
  const [selected, setSelected] = useState<ActivityItem | null>(null);
  const activitiesQuery = useActivities();
  const tasks = useMemo(() => activitiesQuery.data ?? [], [activitiesQuery.data]);

  const list = useMemo(
    () => (filter === "Todas" ? tasks : tasks.filter((task) => task.status === filter)),
    [filter, tasks],
  );

  if (activitiesQuery.isLoading) return <LoadingState label="Carregando atividades..." />;
  if (activitiesQuery.error) {
    return (
      <ErrorState error={activitiesQuery.error} onRetry={() => void activitiesQuery.refetch()} />
    );
  }

  const pending = tasks.filter((t) => t.status === "Pendente").length;
  const submitted = tasks.filter((t) => t.status === "Entregue").length;
  const graded = tasks.filter((t) => t.status === "Avaliada").length;
  const percent = tasks.length ? Math.round(((submitted + graded) / tasks.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Minhas Atividades</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Exercícios, questionários e quizzes dos seus cursos.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Clock} value={String(pending)} label="Pendentes" tone="primary" />
        <StatCard icon={Send} value={String(submitted)} label="Entregues" tone="purple" />
        <StatCard icon={CheckCircle} value={String(graded)} label="Avaliadas" tone="success" />
      </div>

      <Panel className="space-y-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <p className="min-w-0 truncate text-sm font-medium">Atividades entregues</p>
          <span className="shrink-0 text-xs font-semibold text-primary-light">{percent}%</span>
        </div>
        <ProgressBar value={percent} />
        <p className="text-xs text-muted-foreground">
          {submitted + graded} de {tasks.length} atividades entregues.
        </p>
      </Panel>

      <section>
        <SectionTitle title="Atividades" subtitle="Filtre por situação" />
        <div className="mb-4 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === item
                  ? "border-primary/40 bg-primary/12 text-primary-light"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {filterLabels[item]}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState
            title={
              tasks.length ? "Nenhuma atividade nesta categoria" : "Nenhuma atividade cadastrada"
            }
          >
            {tasks.length
              ? "Escolha outro filtro para ver mais."
              : "As atividades dos cursos aparecem aqui."}
          </EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {list.map((task) => {
              const due = parseDate(task.dueDate);
              const late = task.status === "Pendente" && due !== null && due.getTime() < Date.now();
              return (
                <Panel key={task.id} hover className="space-y-4">
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                    <IconBadge icon={categoryIcon(task.course)} tone="primary" />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold">{task.title}</h2>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {task.course} • {task.type}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${tone(task.status)}`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-sm text-muted-foreground">{task.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className={`flex items-center gap-1.5 ${late ? "text-destructive" : ""}`}>
                      <Clock className="size-3.5" />
                      {due ? `Prazo: ${formatDate(due)}` : "Sem prazo"}
                      {late ? " (atrasada)" : ""}
                    </span>
                    {task.score !== null ? (
                      <span className="flex items-center gap-1.5 text-success">
                        <CheckCircle className="size-3.5" /> Nota{" "}
                        {task.score.toLocaleString("pt-BR")}
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    disabled={task.status === "Avaliada"}
                    onClick={() => setSelected(task)}
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50 hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-60"
                  >
                    {task.status === "Pendente" ? (
                      <>
                        <PenLine className="size-4" strokeWidth={1.75} /> Responder
                      </>
                    ) : task.status === "Entregue" ? (
                      <>
                        <ClipboardCheck className="size-4" strokeWidth={1.75} /> Ver / editar
                        resposta
                      </>
                    ) : (
                      <>
                        <CheckCircle className="size-4" strokeWidth={1.75} /> Avaliada
                      </>
                    )}
                  </button>
                </Panel>
              );
            })}
          </div>
        )}
      </section>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected ? <SubmitForm activity={selected} onDone={() => setSelected(null)} /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubmitForm({ activity, onDone }: { activity: ActivityItem; onDone: () => void }) {
  const [answer, setAnswer] = useState(activity.answer ?? "");
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => activityService.submit(activity.id, answer.trim()),
    onSuccess: async () => {
      toast.success("Resposta enviada.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.activities }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
      ]);
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, "Não foi possível enviar a resposta.")),
  });
  const tooShort = answer.trim().length < 3;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{activity.title}</DialogTitle>
        <DialogDescription>{activity.description}</DialogDescription>
      </DialogHeader>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!tooShort) mutation.mutate();
        }}
      >
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Escreva sua resposta..."
          maxLength={10000}
          className="min-h-36 w-full resize-y rounded-xl border border-input bg-surface-2/60 px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60"
        />
        <button
          type="submit"
          disabled={tooShort || mutation.isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light disabled:opacity-60"
        >
          <Send className="size-4" /> {mutation.isPending ? "Enviando..." : "Enviar resposta"}
        </button>
      </form>
    </>
  );
}
