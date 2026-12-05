import { api } from "./api";
import { toNumber } from "@/lib/format";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type DashboardData = {
  completedLessons: number;
  pendingActivities: {
    id: number;
    title: string;
    type: string;
    course: string;
    dueDate: string | null;
  }[];
  upcomingEvents: {
    id: number;
    title: string;
    date: string;
    hour: string | null;
    place: string | null;
  }[];
  certificates: number;
  unreadNotifications: number;
};

export const dashboardService = {
  get: async (): Promise<DashboardData> => {
    const x = await api.get<any>("/dashboard");
    return {
      completedLessons: toNumber(x.progresso?.aulas_concluidas),
      pendingActivities: (x.atividadesPendentes ?? []).map((a: any) => ({
        id: toNumber(a.id),
        title: a.titulo ?? "",
        type: a.tipo ?? "Atividade",
        course: a.curso ?? "",
        dueDate: a.prazo ?? null,
      })),
      upcomingEvents: (x.proximosEventos ?? []).map((e: any) => ({
        id: toNumber(e.id),
        title: e.titulo ?? "",
        date: e.data_evento,
        hour: e.horario ?? null,
        place: e.local ?? null,
      })),
      certificates: (x.certificados ?? []).length,
      unreadNotifications: (x.notificacoesNaoLidas ?? []).length,
    };
  },
};
