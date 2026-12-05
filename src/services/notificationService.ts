import { api } from "./api";
import { toBool, toNumber } from "@/lib/format";
import type { NotificationItem, NotificationKind } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const kinds: Record<string, NotificationKind> = {
  curso: "Cursos",
  cursos: "Cursos",
  atividade: "Atividades",
  atividades: "Atividades",
  evento: "Eventos",
  eventos: "Eventos",
  certificado: "Certificados",
  certificados: "Certificados",
};

export const mapNotification = (x: any): NotificationItem => ({
  id: toNumber(x.id),
  title: x.titulo ?? "",
  description: x.mensagem ?? "",
  kind: kinds[String(x.tipo ?? "").toLowerCase()] ?? "Sistema",
  read: toBool(x.lida),
  createdAt: x.data_criacao ?? "",
});

export const notificationService = {
  list: async () => (await api.get<any[]>("/notificacoes")).map(mapNotification),
  markRead: (id: number) => api.put(`/notificacoes/${id}/lida`, {}),
  markAllRead: () => api.put("/notificacoes/marcar-todas-lidas", {}),
  remove: (id: number) => api.delete(`/notificacoes/${id}`),
};
