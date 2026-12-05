import { api } from "./api";
import { toNumber } from "@/lib/format";
import type { ActivityItem, ActivityStatus } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const statusOf = (x: any): ActivityStatus =>
  x.entrega_status === "concluida" ? "Avaliada" : x.entrega_id ? "Entregue" : "Pendente";

export const mapActivity = (x: any): ActivityItem => ({
  id: toNumber(x.id),
  courseId: toNumber(x.curso_id),
  course: x.curso ?? "",
  courseSlug: x.curso_slug ?? "",
  title: x.titulo ?? "",
  description: x.descricao ?? "",
  type: x.tipo ?? "Atividade",
  dueDate: x.prazo ?? null,
  status: statusOf(x),
  answer: x.entrega_resposta ?? null,
  score: x.entrega_nota == null ? null : toNumber(x.entrega_nota),
  submittedAt: x.entrega_data ?? null,
});

export const activityService = {
  list: async () => (await api.get<any[]>("/atividades")).map(mapActivity),
  submit: (id: number, resposta: string) => api.post(`/atividades/${id}/entrega`, { resposta }),
  create: (body: {
    cursoId: number;
    titulo: string;
    descricao: string;
    tipo: string;
    prazo?: string | null;
  }) => api.post("/atividades", body),
  remove: (id: number) => api.delete(`/atividades/${id}`),
};
