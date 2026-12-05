import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ErrorState, LoadingState } from "@/components/QueryState";
import { Panel, ProgressBar } from "@/components/ui-kit";
import { VideoPlayer } from "@/components/VideoPlayer";
import { errorMessage } from "@/lib/format";
import { NOTIFICATIONS_KEY } from "@/lib/notifications";
import { queryKeys, useCourse } from "@/lib/queries";
import { progressService } from "@/services/progressService";

export function LessonPage({ courseSlug, lessonId }: { courseSlug: string; lessonId: string }) {
  const courseQuery = useCourse(courseSlug);
  const queryClient = useQueryClient();

  const completeMutation = useMutation({
    mutationFn: (id: number) => progressService.complete(id),
    onSuccess: async (result) => {
      toast.success("Aula marcada como concluída.");
      if (result.certificadoEmitido) {
        toast.success("Parabéns! Você concluiu o curso e ganhou um certificado.");
      }
      // Cursos, dashboard, certificados e notificações dependem do progresso.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.courses }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
        queryClient.invalidateQueries({ queryKey: queryKeys.certificates }),
        queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
      ]);
    },
    onError: (error) => toast.error(errorMessage(error, "Não foi possível salvar o progresso.")),
  });

  if (courseQuery.isLoading) return <LoadingState label="Carregando aula..." />;
  if (courseQuery.error && !(courseQuery.error as { status?: number }).status) {
    return <ErrorState error={courseQuery.error} onRetry={() => void courseQuery.refetch()} />;
  }

  const course = courseQuery.data;
  const lessons = (course?.modules ?? []).flatMap((m) => m.lessons);
  const index = lessons.findIndex((item) => String(item.id) === lessonId);
  const lesson = index >= 0 ? lessons[index] : undefined;

  if (!course || !lesson) {
    return (
      <Panel className="py-12 text-center">
        <p className="text-sm font-medium">Aula não encontrada</p>
        <Link to="/cursos" className="mt-3 inline-block text-sm text-primary-light hover:underline">
          Voltar para Meus Cursos
        </Link>
      </Panel>
    );
  }

  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = index < lessons.length - 1 ? lessons[index + 1] : undefined;
  const moduleIndex = (course.modules ?? []).findIndex((item) => item.id === lesson.moduleId);
  const moduleItem = moduleIndex >= 0 ? course.modules?.[moduleIndex] : undefined;
  const done = lesson.status === "concluida";

  return (
    <div className="space-y-6">
      <Link
        to="/cursos/$courseSlug"
        params={{ courseSlug: course.slug }}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {course.title}
      </Link>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {moduleItem ? `Módulo ${moduleIndex + 1}: ${moduleItem.title}` : course.title}
        </p>
        <h1 className="text-2xl font-bold sm:text-3xl">{lesson.title}</h1>
        <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" /> {lesson.duration} min
          </span>
          <span>
            Aula {index + 1} de {lessons.length}
          </span>
          {done ? (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CheckCircle2 className="size-4" /> Concluída
            </span>
          ) : null}
        </p>
      </div>

      <VideoPlayer
        videoUrl={lesson.videoUrl}
        thumbnailUrl={lesson.thumbnailUrl}
        title={lesson.title}
      />

      <Panel className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Progresso do curso</span>
          <span className="font-semibold text-primary-light">{course.progress}%</span>
        </div>
        <ProgressBar value={course.progress} />
      </Panel>

      <Panel className="min-w-0 space-y-3">
        <h2 className="text-base font-semibold">Conteúdo da aula</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{lesson.description}</p>
        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
          {lesson.content}
        </p>
      </Panel>

      <Panel className="flex flex-wrap items-center justify-between gap-3">
        {previous ? (
          <Link
            to="/cursos/$courseSlug/aula/$lessonId"
            params={{ courseSlug: course.slug, lessonId: String(previous.id) }}
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Anterior
          </Link>
        ) : (
          <span />
        )}

        <button
          type="button"
          disabled={done || completeMutation.isPending}
          onClick={() => completeMutation.mutate(lesson.id)}
          className="inline-flex items-center gap-2 rounded-xl bg-success/15 px-4 py-2.5 text-sm font-semibold text-success transition-colors hover:bg-success/25 disabled:cursor-default disabled:opacity-70"
        >
          {completeMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCircle2 className="size-4" />
          )}
          {done ? "Aula concluída" : "Marcar como concluída"}
        </button>

        {next ? (
          <Link
            to="/cursos/$courseSlug/aula/$lessonId"
            params={{ courseSlug: course.slug, lessonId: String(next.id) }}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light"
          >
            Próxima <ArrowRight className="size-4" />
          </Link>
        ) : (
          <span />
        )}
      </Panel>
    </div>
  );
}
