import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, CheckCircle2, Circle, Clock, PlayCircle } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { IconBadge, Panel, ProgressBar, ProgressRing } from "@/components/ui-kit";
import { ApiError } from "@/services/api";
import { categoryIcon, formatMinutes } from "@/lib/format";
import { useCourse } from "@/lib/queries";
import type { Lesson, LessonStatus } from "@/types";

const statusMeta: Record<LessonStatus, { label: string; className: string }> = {
  concluida: { label: "Concluída", className: "bg-success/12 text-success" },
  "em-andamento": { label: "Em andamento", className: "bg-primary/12 text-primary-light" },
  disponivel: { label: "Disponível", className: "bg-muted text-muted-foreground" },
};

function StatusIcon({ status }: { status: LessonStatus }) {
  if (status === "concluida") return <CheckCircle2 className="size-[18px] text-success" />;
  if (status === "em-andamento") return <Circle className="size-[18px] text-primary-light" />;
  return <PlayCircle className="size-[18px] text-muted-foreground" />;
}

function NotFound() {
  return (
    <Panel className="py-12 text-center">
      <p className="text-sm font-medium">Curso não encontrado</p>
      <Link to="/cursos" className="mt-3 inline-block text-sm text-primary-light hover:underline">
        Voltar para Meus Cursos
      </Link>
    </Panel>
  );
}

export function CourseDetailsPage({ courseSlug }: { courseSlug: string }) {
  const courseQuery = useCourse(courseSlug);

  if (courseQuery.isLoading) return <LoadingState label="Carregando curso..." />;
  if (courseQuery.error instanceof ApiError && courseQuery.error.status === 404)
    return <NotFound />;
  if (courseQuery.error) {
    return <ErrorState error={courseQuery.error} onRetry={() => void courseQuery.refetch()} />;
  }

  const course = courseQuery.data;
  if (!course) return <NotFound />;

  const lessons = (course.modules ?? []).flatMap((m) => m.lessons);
  const nextLesson: Lesson | undefined =
    lessons.find((lesson) => lesson.status === "em-andamento") ??
    lessons.find((lesson) => lesson.status !== "concluida") ??
    lessons[0];
  const Icon = categoryIcon(course.category);
  const allDone = lessons.length > 0 && lessons.every((l) => l.status === "concluida");

  return (
    <div className="space-y-8">
      <Link
        to="/cursos"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Meus Cursos
      </Link>

      <Panel className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
            <IconBadge icon={Icon} tone="primary" className="size-12" />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold sm:text-3xl">{course.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{course.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-border px-3 py-1">{course.category}</span>
            <span className="rounded-full border border-border px-3 py-1">
              {course.modules?.length ?? 0} módulos
            </span>
            <span className="rounded-full border border-border px-3 py-1">
              {course.totalLessons} aulas • {formatMinutes(course.totalMinutes)}
            </span>
          </div>

          <div className="max-w-md space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {course.completedLessons} de {course.totalLessons} aulas concluídas
              </span>
              <span className="font-semibold text-primary-light">{course.progress}%</span>
            </div>
            <ProgressBar value={course.progress} />
          </div>

          {nextLesson ? (
            <Link
              to="/cursos/$courseSlug/aula/$lessonId"
              params={{ courseSlug: course.slug, lessonId: String(nextLesson.id) }}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light"
            >
              <PlayCircle className="size-4" strokeWidth={2} />
              {allDone ? "Rever aulas" : course.progress > 0 ? "Continuar aula" : "Começar curso"}
            </Link>
          ) : null}
        </div>

        <div className="justify-self-center lg:justify-self-end">
          <ProgressRing value={course.progress} />
        </div>
      </Panel>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Conteúdo do curso</h2>
        {(course.modules ?? []).length === 0 ? (
          <Panel className="py-10 text-center text-sm text-muted-foreground">
            Este curso ainda não possui aulas cadastradas.
          </Panel>
        ) : null}
        {(course.modules ?? []).map((moduleItem, index) => (
          <Panel key={moduleItem.id} className="p-0">
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 py-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/12 text-xs font-bold text-primary-light">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  Módulo {index + 1}: {moduleItem.title}
                </p>
                <p className="text-xs text-muted-foreground">{moduleItem.lessons.length} aula(s)</p>
              </div>
              <BookOpen className="size-4 shrink-0 text-muted-foreground" />
            </div>
            <ul className="divide-y divide-border">
              {moduleItem.lessons.map((lesson) => {
                const meta = statusMeta[lesson.status];
                return (
                  <li key={lesson.id}>
                    <Link
                      to="/cursos/$courseSlug/aula/$lessonId"
                      params={{ courseSlug: course.slug, lessonId: String(lesson.id) }}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted"
                    >
                      <StatusIcon status={lesson.status} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{lesson.title}</span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="size-3.5" /> {lesson.duration} min
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${meta.className}`}
                      >
                        {meta.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
        ))}
      </section>
    </div>
  );
}
