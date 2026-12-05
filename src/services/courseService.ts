import { api } from "./api";
import { formatMinutes, toBool, toNumber } from "@/lib/format";
import type { Course, CourseStatus, Lesson, LessonStatus, Module } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const lessonStatus = (x: any): LessonStatus => {
  if (toBool(x.concluida)) return "concluida";
  if (toNumber(x.percentual) > 0) return "em-andamento";
  return "disponivel";
};

export const mapLesson = (x: any, courseId = 0): Lesson => ({
  id: toNumber(x.id),
  courseId: toNumber(x.curso_id ?? x.courseId ?? courseId),
  moduleId: toNumber(x.modulo_id ?? x.moduleId),
  title: x.titulo ?? x.title ?? "",
  description: x.descricao ?? x.description ?? "",
  content: x.conteudo ?? x.content ?? "",
  videoUrl: x.video_url ?? x.videoUrl ?? null,
  thumbnailUrl: x.thumbnail_url ?? x.thumbnailUrl ?? null,
  duration: toNumber(x.duracao ?? x.duration),
  order: toNumber(x.ordem ?? x.order, 1),
  status: lessonStatus(x),
});

const statusFor = (total: number, done: number, started: number): CourseStatus => {
  if (total > 0 && done >= total) return "Concluído";
  if (done > 0 || started > 0) return "Em andamento";
  return "Disponível";
};

export const mapCourse = (x: any): Course => {
  const courseId = toNumber(x.id);
  const modules: Module[] | undefined = Array.isArray(x.modulos)
    ? x.modulos.map((m: any): Module => ({
        id: toNumber(m.id),
        courseId,
        title: m.titulo ?? "",
        order: toNumber(m.ordem, 1),
        lessons: (m.aulas ?? []).map((a: any) => mapLesson(a, courseId)),
      }))
    : undefined;

  const lessons = modules?.flatMap((m) => m.lessons);
  const total = lessons ? lessons.length : toNumber(x.total_aulas);
  const done = lessons
    ? lessons.filter((l) => l.status === "concluida").length
    : toNumber(x.aulas_concluidas);
  const started = lessons
    ? lessons.filter((l) => l.status === "em-andamento").length
    : toNumber(x.aulas_iniciadas);
  const minutes = lessons ? lessons.reduce((s, l) => s + l.duration, 0) : toNumber(x.total_minutos);

  return {
    id: courseId,
    slug: x.slug,
    title: x.titulo ?? "",
    description: x.descricao ?? "",
    category: x.categoria ?? "",
    imageUrl: x.imagem_url ?? null,
    status: statusFor(total, done, started),
    progress: total ? Math.round((done / total) * 100) : 0,
    totalLessons: total,
    completedLessons: done,
    totalMinutes: minutes,
    hours: formatMinutes(minutes),
    ...(modules ? { modules } : {}),
  };
};

export const courseService = {
  list: async () => (await api.get<any[]>("/cursos")).map(mapCourse),
  getById: async (idOrSlug: string | number) =>
    mapCourse(await api.get<any>(`/cursos/${encodeURIComponent(String(idOrSlug))}`)),
  create: (input: {
    titulo: string;
    descricao: string;
    categoria: string;
    imagemUrl?: string | null;
  }) => api.post<{ id: number; slug: string }>("/cursos", input),
  update: (
    id: number,
    input: Partial<{
      titulo: string;
      descricao: string;
      categoria: string;
      imagemUrl: string | null;
    }>,
  ) => api.put("/cursos/" + id, input),
  remove: (id: number) => api.delete(`/cursos/${id}`),
  createModule: (courseId: number, input: { titulo: string; descricao?: string; ordem?: number }) =>
    api.post<{ id: number }>(`/cursos/${courseId}/modulos`, input),
  removeModule: (id: number) => api.delete(`/modulos/${id}`),
};
