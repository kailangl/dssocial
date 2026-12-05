import { api } from "./api";
import { parseDate, toNumber } from "@/lib/format";
import type { EventItem } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const mapEvent = (x: any): EventItem => {
  const date = parseDate(x.data_evento) ?? new Date();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return {
    id: toNumber(x.id),
    title: x.titulo ?? "",
    description: x.descricao ?? "",
    date,
    hour: x.horario ?? null,
    place: x.local ?? null,
    imageUrl: x.imagem_url ?? null,
    upcoming: date.getTime() >= startOfToday.getTime(),
  };
};

export const eventService = {
  list: async () => (await api.get<any[]>("/eventos")).map(mapEvent),
  create: (body: {
    titulo: string;
    descricao: string;
    dataEvento: string;
    horario?: string;
    local?: string;
  }) => api.post("/eventos", body),
  remove: (id: number) => api.delete(`/eventos/${id}`),
};
