import { createFileRoute, redirect } from "@tanstack/react-router";
import { authSession } from "@/lib/auth";
import { CourseDetailsPage } from "@/pages/Courses/CourseDetailsPage";

export const Route = createFileRoute("/cursos/$courseSlug/")({
  beforeLoad: () => {
    if (!authSession.isAuthenticated()) throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "Curso — Evolua" },
      { name: "description", content: "Detalhes do curso, módulos, aulas e progresso." },
    ],
  }),
  component: CourseDetailsRoute,
});

function CourseDetailsRoute() {
  const { courseSlug } = Route.useParams();
  return <CourseDetailsPage courseSlug={courseSlug} />;
}
