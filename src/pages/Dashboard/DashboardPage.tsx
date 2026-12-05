import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle,
  ClipboardCheck,
  Clock,
  MapPin,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState, ErrorState, LoadingState } from "@/components/QueryState";
import { Panel, ProgressRing, SectionTitle, StatCard } from "@/components/ui-kit";
import { formatDate } from "@/lib/format";
import { useProfile } from "@/lib/profile";
import { useCourses, useDashboard } from "@/lib/queries";

export function DashboardPage() {
  const { firstName } = useProfile();
  const coursesQuery = useCourses();
  const dashboardQuery = useDashboard();

  if (coursesQuery.isLoading || dashboardQuery.isLoading) return <LoadingState />;
  if (coursesQuery.error || dashboardQuery.error) {
    return (
      <ErrorState
        error={coursesQuery.error ?? dashboardQuery.error}
        onRetry={() => {
          void coursesQuery.refetch();
          void dashboardQuery.refetch();
        }}
      />
    );
  }

  const courses = coursesQuery.data ?? [];
  const dashboard = dashboardQuery.data!;
  const totalLessons = courses.reduce((sum, c) => sum + c.totalLessons, 0);
  const doneLessons = courses.reduce((sum, c) => sum + c.completedLessons, 0);
  const overall = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0;
  const ongoing = courses.filter((c) => c.status === "Em andamento");
  const highlighted = (
    ongoing.length ? ongoing : courses.filter((c) => c.status === "Disponível")
  ).slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Olá, {firstName}!</h1>
        <p className="text-sm text-muted-foreground">Este é o resumo da sua jornada no Evolua.</p>
      </div>

      <section className="panel relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-primary/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-24 size-56 rounded-full bg-purple/14 blur-3xl"
        />
        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary-light">
              <Sparkles className="size-3.5" strokeWidth={1.75} />
              {ongoing.length ? "Jornada em andamento" : "Comece sua jornada"}
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Continue aprendendo</h2>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground sm:text-base">
                {doneLessons
                  ? `Você já concluiu ${doneLessons} de ${totalLessons} aulas. Retome de onde parou.`
                  : "Escolha um curso e assista à primeira aula."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/cursos"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary-light"
              >
                Continuar estudando
                <ArrowRight className="size-4" strokeWidth={2} />
              </Link>
              <Link
                to="/atividades"
                className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                Ver atividades
              </Link>
            </div>
          </div>
          <div className="justify-self-center lg:justify-self-end">
            <ProgressRing value={overall} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CheckCircle}
          value={String(doneLessons)}
          label="Aulas concluídas"
          tone="primary"
        />
        <StatCard
          icon={BookOpen}
          value={String(ongoing.length)}
          label="Cursos em andamento"
          tone="primary"
        />
        <StatCard
          icon={ClipboardCheck}
          value={String(dashboard.pendingActivities.length)}
          label="Atividades pendentes"
          tone="success"
        />
        <StatCard
          icon={Award}
          value={String(dashboard.certificates)}
          label="Certificados"
          tone="purple"
        />
      </section>

      <section>
        <SectionTitle
          title={ongoing.length ? "Meus cursos em andamento" : "Cursos para começar"}
          subtitle={ongoing.length ? "Retome de onde parou" : "Escolha por onde começar"}
          action={
            <Link
              to="/cursos"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary-light hover:underline"
            >
              Ver tudo <ArrowRight className="size-4" />
            </Link>
          }
        />
        {highlighted.length === 0 ? (
          <EmptyState title="Nenhum curso disponível ainda">
            Os cursos aparecem aqui assim que forem cadastrados.
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {highlighted.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <SectionTitle
            title="Atividades pendentes"
            subtitle="O que falta entregar"
            action={
              <Link
                to="/atividades"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary-light hover:underline"
              >
                Ver tudo <ArrowRight className="size-4" />
              </Link>
            }
          />
          {dashboard.pendingActivities.length === 0 ? (
            <EmptyState title="Nenhuma atividade pendente">Tudo em dia!</EmptyState>
          ) : (
            <Panel className="divide-y divide-border p-0">
              {dashboard.pendingActivities.slice(0, 4).map((activity) => (
                <div
                  key={activity.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-4"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success/12 text-success">
                    <ClipboardCheck className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{activity.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {activity.course} • {activity.type}
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    <span className="hidden sm:inline">
                      {activity.dueDate ? formatDate(activity.dueDate) : "Sem prazo"}
                    </span>
                  </span>
                </div>
              ))}
            </Panel>
          )}
        </div>

        <div className="min-w-0">
          <SectionTitle
            title="Próximos eventos"
            subtitle="Oficinas e encontros"
            action={
              <Link
                to="/eventos"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary-light hover:underline"
              >
                Ver tudo <ArrowRight className="size-4" />
              </Link>
            }
          />
          {dashboard.upcomingEvents.length === 0 ? (
            <EmptyState title="Nenhum evento agendado" />
          ) : (
            <Panel className="divide-y divide-border p-0">
              {dashboard.upcomingEvents.slice(0, 4).map((event) => (
                <div
                  key={event.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-5 py-4"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-purple/12 text-purple-light">
                    <CalendarDays className="size-[18px]" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{event.title}</p>
                    <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                      <span>
                        {formatDate(event.date)}
                        {event.hour ? ` • ${event.hour}` : ""}
                      </span>
                      {event.place ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" /> {event.place}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
              ))}
            </Panel>
          )}
        </div>
      </section>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <TrendingUp className="size-3.5" /> Progresso geral: {overall}% das aulas disponíveis.
      </p>
    </div>
  );
}
