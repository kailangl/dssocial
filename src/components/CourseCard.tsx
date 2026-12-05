import { Link } from "@tanstack/react-router";
import { ArrowRight, PlayCircle } from "lucide-react";
import type { Course } from "@/types";
import { categoryIcon } from "@/lib/format";
import { IconBadge, Panel, ProgressBar } from "./ui-kit";

export function CourseCard({ course }: { course: Course }) {
  return (
    <Panel hover className="flex flex-col gap-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
        <IconBadge icon={categoryIcon(course.category)} tone="primary" />
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold">{course.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{course.description}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {course.completedLessons} de {course.totalLessons} aulas
          </span>
          <span className="font-semibold text-primary-light">{course.progress}%</span>
        </div>
        <ProgressBar value={course.progress} />
      </div>

      <Link
        to="/cursos/$courseSlug"
        params={{ courseSlug: course.slug }}
        className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50 hover:bg-primary hover:text-primary-foreground"
      >
        <PlayCircle className="size-4" strokeWidth={1.75} />
        {course.progress > 0 ? "Continuar" : "Começar"}
        <ArrowRight className="size-4" strokeWidth={1.75} />
      </Link>
    </Panel>
  );
}
