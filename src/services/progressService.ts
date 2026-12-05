import { api } from "./api";

export const progressService = {
  update: (lessonId: number, percentual: number) =>
    api.put<{ concluida: boolean }>(`/aulas/${lessonId}/progresso`, { percentual }),
  complete: (lessonId: number) =>
    api.post<{ concluida: boolean; certificadoEmitido: string | null }>(
      `/aulas/${lessonId}/concluir`,
      {},
    ),
};
