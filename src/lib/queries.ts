import { useQuery } from "@tanstack/react-query";
import { activityService } from "@/services/activityService";
import { certificateService } from "@/services/certificateService";
import { courseService } from "@/services/courseService";
import { dashboardService } from "@/services/dashboardService";
import { eventService } from "@/services/eventService";
import { faqService } from "@/services/faqService";

/** Chaves do React Query: invalidar "cursos" após progresso atualiza todas as telas. */
export const queryKeys = {
  courses: ["cursos"] as const,
  course: (slug: string) => ["cursos", slug] as const,
  dashboard: ["dashboard"] as const,
  activities: ["atividades"] as const,
  certificates: ["certificados"] as const,
  events: ["eventos"] as const,
  faq: ["faq"] as const,
  users: ["usuarios"] as const,
};

export const useCourses = () =>
  useQuery({ queryKey: queryKeys.courses, queryFn: courseService.list });
export const useCourse = (slug: string) =>
  useQuery({ queryKey: queryKeys.course(slug), queryFn: () => courseService.getById(slug) });
export const useDashboard = () =>
  useQuery({ queryKey: queryKeys.dashboard, queryFn: dashboardService.get });
export const useActivities = () =>
  useQuery({ queryKey: queryKeys.activities, queryFn: activityService.list });
export const useCertificates = () =>
  useQuery({ queryKey: queryKeys.certificates, queryFn: certificateService.list });
export const useEvents = () => useQuery({ queryKey: queryKeys.events, queryFn: eventService.list });
export const useFaq = () => useQuery({ queryKey: queryKeys.faq, queryFn: faqService.list });
