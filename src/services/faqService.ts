import { api } from "./api";
import { toNumber } from "@/lib/format";
import type { FaqItem } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const faqService = {
  list: async (): Promise<FaqItem[]> =>
    (await api.get<any[]>("/faq")).map((x) => ({
      id: toNumber(x.id),
      category: x.categoria ?? "Geral",
      question: x.pergunta ?? "",
      answer: x.resposta ?? "",
    })),
  create: (body: { pergunta: string; resposta: string; categoria: string }) =>
    api.post("/faq", body),
  remove: (id: number) => api.delete(`/faq/${id}`),
};
