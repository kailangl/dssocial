import { api } from "./api";
import { toNumber } from "@/lib/format";
import type { CertificateItem } from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */

const mapCertificate = (x: any): CertificateItem => ({
  id: toNumber(x.id),
  courseId: toNumber(x.curso_id),
  course: x.curso ?? "",
  code: x.codigo ?? "",
  issuedAt: x.data_emissao ?? "",
  fileUrl: x.arquivo_url ?? null,
});

export const certificateService = {
  list: async () => (await api.get<any[]>("/certificados")).map(mapCertificate),
  /** Validação pública pelo código impresso no certificado. */
  validate: (code: string) =>
    api.get<{
      valido: boolean;
      codigo: string;
      curso: string;
      usuario: string;
      data_emissao: string;
    }>(`/certificados/validar/${encodeURIComponent(code.trim())}`),
};
