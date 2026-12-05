import { api } from "./api";
import { toBool, toNumber } from "@/lib/format";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "aluno" | "admin";
  active: boolean;
  joinedAt: string;
  completedLessons: number;
  certificates: number;
};

export const userService = {
  /** Admin: lista de usuários. */
  list: async (): Promise<AdminUser[]> =>
    (await api.get<any[]>("/usuarios")).map((u) => ({
      id: toNumber(u.id),
      name: u.nome ?? "",
      email: u.email ?? "",
      role: u.role === "admin" ? "admin" : "aluno",
      active: toBool(u.ativo),
      joinedAt: u.data_cadastro ?? "",
      completedLessons: toNumber(u.aulas_concluidas),
      certificates: toNumber(u.certificados),
    })),
  /** Admin: altera papel ou status. */
  update: (id: number, input: { role?: "aluno" | "admin"; ativo?: boolean }) =>
    api.put(`/usuarios/${id}`, input),
};
