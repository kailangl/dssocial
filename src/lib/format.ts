import type { LucideIcon } from "lucide-react";
import { resolveIcon } from "@/utils/icons";

/** MariaDB devolve DECIMAL/SUM como string e BOOLEAN como 0/1: normaliza. */
export const toNumber = (value: unknown, fallback = 0): number => {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
};

export const toBool = (value: unknown): boolean =>
  value === true || value === 1 || value === "1" || value === "true";

export const parseDate = (value: unknown): Date | null => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
};

export const formatDate = (value: unknown, options?: Intl.DateTimeFormatOptions): string => {
  const d = parseDate(value);
  return d
    ? d
        .toLocaleDateString("pt-BR", options ?? { day: "2-digit", month: "short", year: "numeric" })
        .replace(".", "")
    : "—";
};

export const formatRelative = (value: unknown): string => {
  const d = parseDate(value);
  if (!d) return "";
  const diffMin = Math.round((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "agora";
  if (diffMin < 60) return `há ${diffMin} min`;
  const h = Math.round(diffMin / 60);
  if (h < 24) return `há ${h} h`;
  const days = Math.round(h / 24);
  if (days < 30) return `há ${days} dia(s)`;
  return formatDate(d);
};

export const formatMinutes = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
};

const categoryIcons: Record<string, string> = {
  "informática básica": "Monitor",
  informatica: "Monitor",
  internet: "Globe",
  hardware: "Cpu",
  excel: "FileSpreadsheet",
  software: "BookOpen",
  "segurança digital": "ShieldCheck",
};

/** Ícone a partir da categoria do curso (o banco não guarda ícone). */
export const categoryIcon = (category: string | undefined): LucideIcon =>
  resolveIcon(categoryIcons[(category ?? "").trim().toLowerCase()] ?? "BookOpen");

export const errorMessage = (
  error: unknown,
  fallback = "Algo deu errado. Tente novamente.",
): string => (error instanceof Error && error.message ? error.message : fallback);
