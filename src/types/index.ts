/**
 * Tipos compartilhados do frontend. A conversão de snake_case (MariaDB)
 * para camelCase acontece nos services (src/services).
 */

export type Id = number;

export interface User {
  id: Id;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "aluno" | "admin";
  turma?: string;
  joinedAt?: string;
}

export type CourseStatus = "Em andamento" | "Concluído" | "Disponível";

export type LessonStatus = "concluida" | "em-andamento" | "disponivel";

export interface Lesson {
  id: Id;
  courseId: Id;
  moduleId: Id;
  title: string;
  description: string;
  /** Conteúdo textual da aula. */
  content: string;
  /** URL do vídeo (https, embed do YouTube/Vimeo ou arquivo em /videos). */
  videoUrl: string | null;
  thumbnailUrl: string | null;
  /** Duração em minutos. */
  duration: number;
  order: number;
  status: LessonStatus;
}

export interface Module {
  id: Id;
  courseId: Id;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Course {
  id: Id;
  slug: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;
  status: CourseStatus;
  /** 0 a 100 */
  progress: number;
  totalLessons: number;
  completedLessons: number;
  totalMinutes: number;
  hours: string;
  modules?: Module[];
}

export interface LessonInput {
  titulo: string;
  descricao: string;
  conteudo: string;
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  duracao?: number;
  ordem?: number;
}

export interface LessonVideoInput {
  videoUrl: string;
  thumbnailUrl?: string | null;
  duracao?: number;
}

export type ActivityStatus = "Pendente" | "Entregue" | "Avaliada";

export interface ActivityItem {
  id: Id;
  courseId: Id;
  course: string;
  courseSlug: string;
  title: string;
  description: string;
  type: string;
  dueDate: string | null;
  status: ActivityStatus;
  answer: string | null;
  score: number | null;
  submittedAt: string | null;
}

export interface CertificateItem {
  id: Id;
  courseId: Id;
  course: string;
  code: string;
  issuedAt: string;
  fileUrl: string | null;
}

export interface EventItem {
  id: Id;
  title: string;
  description: string;
  date: Date;
  hour: string | null;
  place: string | null;
  imageUrl: string | null;
  upcoming: boolean;
}

export type NotificationKind = "Cursos" | "Atividades" | "Eventos" | "Certificados" | "Sistema";

export interface NotificationItem {
  id: Id;
  title: string;
  description: string;
  kind: NotificationKind;
  read: boolean;
  createdAt: string;
}

export interface FaqItem {
  id: Id;
  category: string;
  question: string;
  answer: string;
}
