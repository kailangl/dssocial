import { api } from "./api";
import type { LessonInput, LessonVideoInput } from "@/types";

/** Escrita de aulas (somente administradores). */
export const lessonService = {
  create: (moduleId: number, input: LessonInput) =>
    api.post<{ id: number }>(`/modulos/${moduleId}/aulas`, input),
  update: (id: number, input: Partial<LessonInput>) => api.put(`/aulas/${id}`, input),
  remove: (id: number) => api.delete(`/aulas/${id}`),
  setVideo: (id: number, input: LessonVideoInput) => api.post(`/aulas/${id}/video`, input),
};
