import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  HelpCircle,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorState, LoadingState } from "@/components/QueryState";
import { Panel, SectionTitle, StatCard } from "@/components/ui-kit";
import { useAuth } from "@/lib/auth";
import { errorMessage, formatDate } from "@/lib/format";
import { queryKeys, useActivities, useCourse, useCourses, useEvents, useFaq } from "@/lib/queries";
import { activityService } from "@/services/activityService";
import { courseService } from "@/services/courseService";
import { eventService } from "@/services/eventService";
import { faqService } from "@/services/faqService";
import { lessonService } from "@/services/lessonService";
import { userService } from "@/services/userService";

const field =
  "w-full rounded-xl border border-input bg-surface-2/60 px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/60";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light disabled:opacity-60";
const iconBtn =
  "grid size-9 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive";

/** Mutação com toast de sucesso/erro e invalidação das listas afetadas. */
function useAdminMutation<T>(
  fn: (input: T) => Promise<unknown>,
  success: string,
  keys: readonly (readonly string[])[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      toast.success(success);
      await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}

function FormCard({
  title,
  children,
  onSubmit,
}: {
  title: string;
  children: ReactNode;
  onSubmit: () => void;
}) {
  return (
    <Panel className="space-y-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <form
        className="space-y-3"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        {children}
      </form>
    </Panel>
  );
}

export function AdminPage() {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return (
      <EmptyState title="Acesso restrito">Esta área é exclusiva para administradores.</EmptyState>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Administração</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie usuários, cursos, atividades, eventos e perguntas frequentes.
        </p>
      </div>

      <Tabs defaultValue="usuarios" className="space-y-6">
        <TabsList className="flex h-auto flex-wrap justify-start gap-1">
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
          <TabsTrigger value="cursos">Cursos</TabsTrigger>
          <TabsTrigger value="atividades">Atividades</TabsTrigger>
          <TabsTrigger value="eventos">Eventos</TabsTrigger>
          <TabsTrigger value="faq">FAQ</TabsTrigger>
        </TabsList>
        <TabsContent value="usuarios">
          <UsersTab currentUserId={user.id} />
        </TabsContent>
        <TabsContent value="cursos">
          <CoursesTab />
        </TabsContent>
        <TabsContent value="atividades">
          <ActivitiesTab />
        </TabsContent>
        <TabsContent value="eventos">
          <EventsTab />
        </TabsContent>
        <TabsContent value="faq">
          <FaqTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function UsersTab({ currentUserId }: { currentUserId: number }) {
  const usersQuery = useQuery({ queryKey: queryKeys.users, queryFn: userService.list });
  const coursesQuery = useCourses();
  const update = useAdminMutation(
    ({ id, ...input }: { id: number; role?: "aluno" | "admin"; ativo?: boolean }) =>
      userService.update(id, input),
    "Usuário atualizado.",
    [queryKeys.users],
  );

  if (usersQuery.isLoading) return <LoadingState label="Carregando usuários..." />;
  if (usersQuery.error)
    return <ErrorState error={usersQuery.error} onRetry={() => void usersQuery.refetch()} />;

  const users = usersQuery.data ?? [];
  const students = users.filter((u) => u.role === "aluno");

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          value={String(students.length)}
          label="Alunos cadastrados"
          tone="primary"
        />
        <StatCard
          icon={ShieldCheck}
          value={String(users.length - students.length)}
          label="Administradores"
          tone="purple"
        />
        <StatCard
          icon={BookOpen}
          value={String(coursesQuery.data?.length ?? 0)}
          label="Cursos ativos"
          tone="primary"
        />
        <StatCard
          icon={ClipboardCheck}
          value={String(users.reduce((s, u) => s + u.certificates, 0))}
          label="Certificados emitidos"
          tone="success"
        />
      </div>

      <Panel className="divide-y divide-border overflow-x-auto p-0">
        {users.map((u) => (
          <div
            key={u.id}
            className="grid grid-cols-[minmax(0,1fr)] items-center gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto]"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {u.name}{" "}
                {u.active ? null : <span className="text-xs text-destructive">(inativo)</span>}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {u.email} • desde {formatDate(u.joinedAt)} • {u.completedLessons} aula(s) •{" "}
                {u.certificates} certificado(s)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label={`Papel de ${u.name}`}
                value={u.role}
                disabled={u.id === currentUserId || update.isPending}
                onChange={(e) =>
                  update.mutate({ id: u.id, role: e.target.value as "aluno" | "admin" })
                }
                className="rounded-xl border border-input bg-surface-2/60 px-3 py-2 text-xs outline-none"
              >
                <option value="aluno">Aluno</option>
                <option value="admin">Administrador</option>
              </select>
              <button
                type="button"
                disabled={u.id === currentUserId || update.isPending}
                onClick={() => update.mutate({ id: u.id, ativo: !u.active })}
                className="rounded-xl border border-border px-3 py-2 text-xs font-semibold transition-colors hover:border-primary/50 disabled:opacity-50"
              >
                {u.active ? "Desativar" : "Reativar"}
              </button>
            </div>
          </div>
        ))}
      </Panel>
    </div>
  );
}

function CoursesTab() {
  const coursesQuery = useCourses();
  const [form, setForm] = useState({ titulo: "", descricao: "", categoria: "" });
  const [selectedSlug, setSelectedSlug] = useState("");
  const create = useAdminMutation(courseService.create, "Curso criado.", [queryKeys.courses]);
  const remove = useAdminMutation(courseService.remove, "Curso removido.", [queryKeys.courses]);

  if (coursesQuery.isLoading) return <LoadingState label="Carregando cursos..." />;
  if (coursesQuery.error)
    return <ErrorState error={coursesQuery.error} onRetry={() => void coursesQuery.refetch()} />;
  const courses = coursesQuery.data ?? [];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <FormCard
          title="Novo curso"
          onSubmit={() =>
            create.mutate(
              {
                titulo: form.titulo.trim(),
                descricao: form.descricao.trim(),
                categoria: form.categoria.trim(),
              },
              { onSuccess: () => setForm({ titulo: "", descricao: "", categoria: "" }) },
            )
          }
        >
          <input
            className={field}
            placeholder="Título"
            required
            minLength={2}
            value={form.titulo}
            onChange={(e) => setForm({ ...form, titulo: e.target.value })}
          />
          <input
            className={field}
            placeholder="Categoria (ex.: Informática Básica)"
            required
            minLength={2}
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
          />
          <textarea
            className={`${field} min-h-20`}
            placeholder="Descrição"
            required
            minLength={2}
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          />
          <button type="submit" disabled={create.isPending} className={primaryBtn}>
            <Plus className="size-4" /> Criar curso
          </button>
        </FormCard>

        <SectionTitle title="Cursos" subtitle={`${courses.length} curso(s) ativo(s)`} />
        {courses.length === 0 ? (
          <EmptyState title="Nenhum curso cadastrado" />
        ) : (
          <Panel className="divide-y divide-border p-0">
            {courses.map((c) => (
              <div
                key={c.id}
                className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {c.category} • {c.totalLessons} aula(s)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlug(c.slug)}
                  className="rounded-xl border border-border px-3 py-2 text-xs font-semibold transition-colors hover:border-primary/50"
                >
                  Conteúdo
                </button>
                <button
                  type="button"
                  aria-label={`Remover ${c.title}`}
                  className={iconBtn}
                  onClick={() => {
                    if (
                      window.confirm(
                        `Remover o curso "${c.title}"? Ele deixará de aparecer para os alunos.`,
                      )
                    ) {
                      remove.mutate(c.id);
                    }
                  }}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </Panel>
        )}
      </div>

      <div>
        {selectedSlug ? (
          <CourseContentEditor slug={selectedSlug} />
        ) : (
          <EmptyState title="Selecione um curso">
            Clique em “Conteúdo” para gerenciar módulos e aulas.
          </EmptyState>
        )}
      </div>
    </div>
  );
}

function CourseContentEditor({ slug }: { slug: string }) {
  const courseQuery = useCourse(slug);
  const [moduleTitle, setModuleTitle] = useState("");
  const [lesson, setLesson] = useState({
    moduleId: "",
    titulo: "",
    descricao: "",
    conteudo: "",
    videoUrl: "",
    duracao: "",
  });
  const keys = [queryKeys.courses] as const;
  const createModule = useAdminMutation(
    (input: { courseId: number; titulo: string; ordem: number }) =>
      courseService.createModule(input.courseId, { titulo: input.titulo, ordem: input.ordem }),
    "Módulo criado.",
    keys,
  );
  const removeModule = useAdminMutation(courseService.removeModule, "Módulo removido.", keys);
  const createLesson = useAdminMutation(
    (input: { moduleId: number; ordem: number }) =>
      lessonService.create(input.moduleId, {
        titulo: lesson.titulo.trim(),
        descricao: lesson.descricao.trim(),
        conteudo: lesson.conteudo.trim(),
        videoUrl: lesson.videoUrl.trim() || null,
        duracao: Number(lesson.duracao) || 0,
        ordem: input.ordem,
      }),
    "Aula criada.",
    keys,
  );
  const removeLesson = useAdminMutation(lessonService.remove, "Aula removida.", keys);

  if (courseQuery.isLoading) return <LoadingState />;
  if (courseQuery.error || !courseQuery.data) return <ErrorState error={courseQuery.error} />;
  const course = courseQuery.data;
  const modules = course.modules ?? [];

  return (
    <div className="space-y-4">
      <SectionTitle title={course.title} subtitle="Módulos e aulas" />
      <FormCard
        title="Novo módulo"
        onSubmit={() =>
          createModule.mutate(
            { courseId: course.id, titulo: moduleTitle.trim(), ordem: modules.length + 1 },
            { onSuccess: () => setModuleTitle("") },
          )
        }
      >
        <div className="flex gap-2">
          <input
            className={field}
            placeholder="Título do módulo"
            required
            minLength={2}
            value={moduleTitle}
            onChange={(e) => setModuleTitle(e.target.value)}
          />
          <button
            type="submit"
            disabled={createModule.isPending}
            className={primaryBtn}
            aria-label="Criar módulo"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </FormCard>

      {modules.length > 0 ? (
        <FormCard
          title="Nova aula"
          onSubmit={() => {
            const mod = modules.find((m) => String(m.id) === lesson.moduleId);
            if (!mod) {
              toast.error("Escolha o módulo da aula.");
              return;
            }
            createLesson.mutate(
              { moduleId: mod.id, ordem: mod.lessons.length + 1 },
              {
                onSuccess: () =>
                  setLesson({
                    ...lesson,
                    titulo: "",
                    descricao: "",
                    conteudo: "",
                    videoUrl: "",
                    duracao: "",
                  }),
              },
            );
          }}
        >
          <select
            className={field}
            required
            value={lesson.moduleId}
            onChange={(e) => setLesson({ ...lesson, moduleId: e.target.value })}
          >
            <option value="">Módulo...</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <input
            className={field}
            placeholder="Título da aula"
            required
            minLength={2}
            value={lesson.titulo}
            onChange={(e) => setLesson({ ...lesson, titulo: e.target.value })}
          />
          <input
            className={field}
            placeholder="Resumo"
            required
            value={lesson.descricao}
            onChange={(e) => setLesson({ ...lesson, descricao: e.target.value })}
          />
          <textarea
            className={`${field} min-h-20`}
            placeholder="Conteúdo da aula"
            required
            value={lesson.conteudo}
            onChange={(e) => setLesson({ ...lesson, conteudo: e.target.value })}
          />
          <input
            className={field}
            placeholder="Vídeo: link do YouTube (qualquer formato) ou /videos/aula.mp4"
            value={lesson.videoUrl}
            onChange={(e) => setLesson({ ...lesson, videoUrl: e.target.value })}
          />
          <input
            className={field}
            type="number"
            min={0}
            placeholder="Duração (min)"
            value={lesson.duracao}
            onChange={(e) => setLesson({ ...lesson, duracao: e.target.value })}
          />
          <button type="submit" disabled={createLesson.isPending} className={primaryBtn}>
            <Plus className="size-4" /> Criar aula
          </button>
        </FormCard>
      ) : null}

      {modules.map((m, i) => (
        <Panel key={m.id} className="p-0">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-5 py-3">
            <p className="truncate text-sm font-semibold">
              Módulo {i + 1}: {m.title}
            </p>
            <button
              type="button"
              aria-label={`Remover módulo ${m.title}`}
              className={iconBtn}
              onClick={() =>
                window.confirm(`Remover o módulo "${m.title}" e ocultar suas aulas?`) &&
                removeModule.mutate(m.id)
              }
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          {m.lessons.length === 0 ? (
            <p className="px-5 py-3 text-xs text-muted-foreground">Sem aulas.</p>
          ) : (
            <ul className="divide-y divide-border">
              {m.lessons.map((l) => (
                <li
                  key={l.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-5 py-2.5"
                >
                  <span className="min-w-0 truncate text-sm">
                    {l.title}{" "}
                    <span className="text-xs text-muted-foreground">
                      • {l.duration} min{l.videoUrl ? " • vídeo" : ""}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remover aula ${l.title}`}
                    className={iconBtn}
                    onClick={() =>
                      window.confirm(`Remover a aula "${l.title}"?`) && removeLesson.mutate(l.id)
                    }
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ))}
    </div>
  );
}

function ActivitiesTab() {
  const activitiesQuery = useActivities();
  const coursesQuery = useCourses();
  const [form, setForm] = useState({
    cursoId: "",
    titulo: "",
    descricao: "",
    tipo: "Atividade",
    prazo: "",
  });
  const keys = [queryKeys.activities, queryKeys.dashboard] as const;
  const create = useAdminMutation(activityService.create, "Atividade criada.", keys);
  const remove = useAdminMutation(activityService.remove, "Atividade removida.", keys);

  if (activitiesQuery.isLoading) return <LoadingState />;
  if (activitiesQuery.error)
    return (
      <ErrorState error={activitiesQuery.error} onRetry={() => void activitiesQuery.refetch()} />
    );

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <FormCard
        title="Nova atividade"
        onSubmit={() =>
          create.mutate(
            {
              cursoId: Number(form.cursoId),
              titulo: form.titulo.trim(),
              descricao: form.descricao.trim(),
              tipo: form.tipo,
              prazo: form.prazo ? new Date(`${form.prazo}T23:59:00`).toISOString() : null,
            },
            { onSuccess: () => setForm({ ...form, titulo: "", descricao: "", prazo: "" }) },
          )
        }
      >
        <select
          className={field}
          required
          value={form.cursoId}
          onChange={(e) => setForm({ ...form, cursoId: e.target.value })}
        >
          <option value="">Curso...</option>
          {(coursesQuery.data ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <input
          className={field}
          placeholder="Título"
          required
          minLength={2}
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
        />
        <textarea
          className={`${field} min-h-20`}
          placeholder="Enunciado"
          required
          minLength={2}
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
        />
        <select
          className={field}
          value={form.tipo}
          onChange={(e) => setForm({ ...form, tipo: e.target.value })}
        >
          {["Atividade", "Questionário", "Exercício", "Quiz"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <label className="block space-y-1 text-xs text-muted-foreground">
          Prazo (opcional)
          <input
            className={field}
            type="date"
            value={form.prazo}
            onChange={(e) => setForm({ ...form, prazo: e.target.value })}
          />
        </label>
        <button type="submit" disabled={create.isPending} className={primaryBtn}>
          <Plus className="size-4" /> Criar atividade
        </button>
      </FormCard>

      <SimpleList
        icon={ClipboardCheck}
        items={(activitiesQuery.data ?? []).map((a) => ({
          id: a.id,
          title: a.title,
          subtitle: `${a.course} • ${a.type}${a.dueDate ? ` • prazo ${formatDate(a.dueDate)}` : ""}`,
        }))}
        onRemove={(id) => remove.mutate(id)}
        empty="Nenhuma atividade cadastrada"
      />
    </div>
  );
}

function EventsTab() {
  const eventsQuery = useEvents();
  const [form, setForm] = useState({ titulo: "", descricao: "", data: "", horario: "", local: "" });
  const keys = [queryKeys.events, queryKeys.dashboard] as const;
  const create = useAdminMutation(eventService.create, "Evento criado.", keys);
  const remove = useAdminMutation(eventService.remove, "Evento removido.", keys);

  if (eventsQuery.isLoading) return <LoadingState />;
  if (eventsQuery.error)
    return <ErrorState error={eventsQuery.error} onRetry={() => void eventsQuery.refetch()} />;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <FormCard
        title="Novo evento"
        onSubmit={() =>
          create.mutate(
            {
              titulo: form.titulo.trim(),
              descricao: form.descricao.trim(),
              dataEvento: new Date(`${form.data}T${form.horario || "00:00"}:00`).toISOString(),
              ...(form.horario ? { horario: form.horario } : {}),
              ...(form.local.trim() ? { local: form.local.trim() } : {}),
            },
            {
              onSuccess: () =>
                setForm({ titulo: "", descricao: "", data: "", horario: "", local: "" }),
            },
          )
        }
      >
        <input
          className={field}
          placeholder="Título"
          required
          minLength={2}
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
        />
        <textarea
          className={`${field} min-h-20`}
          placeholder="Descrição"
          required
          minLength={2}
          value={form.descricao}
          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            className={field}
            type="date"
            required
            value={form.data}
            onChange={(e) => setForm({ ...form, data: e.target.value })}
          />
          <input
            className={field}
            type="time"
            value={form.horario}
            onChange={(e) => setForm({ ...form, horario: e.target.value })}
          />
        </div>
        <input
          className={field}
          placeholder="Local (ex.: Laboratório 1 ou Online)"
          value={form.local}
          onChange={(e) => setForm({ ...form, local: e.target.value })}
        />
        <button type="submit" disabled={create.isPending} className={primaryBtn}>
          <Plus className="size-4" /> Criar evento
        </button>
      </FormCard>

      <SimpleList
        icon={CalendarDays}
        items={(eventsQuery.data ?? []).map((e) => ({
          id: e.id,
          title: e.title,
          subtitle: `${formatDate(e.date)}${e.hour ? ` • ${e.hour}` : ""}${e.place ? ` • ${e.place}` : ""}`,
        }))}
        onRemove={(id) => remove.mutate(id)}
        empty="Nenhum evento cadastrado"
      />
    </div>
  );
}

function FaqTab() {
  const faqQuery = useFaq();
  const [form, setForm] = useState({ pergunta: "", resposta: "", categoria: "" });
  const create = useAdminMutation(faqService.create, "Pergunta criada.", [queryKeys.faq]);
  const remove = useAdminMutation(faqService.remove, "Pergunta removida.", [queryKeys.faq]);

  if (faqQuery.isLoading) return <LoadingState />;
  if (faqQuery.error)
    return <ErrorState error={faqQuery.error} onRetry={() => void faqQuery.refetch()} />;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <FormCard
        title="Nova pergunta"
        onSubmit={() =>
          create.mutate(
            {
              pergunta: form.pergunta.trim(),
              resposta: form.resposta.trim(),
              categoria: form.categoria.trim(),
            },
            { onSuccess: () => setForm({ pergunta: "", resposta: "", categoria: form.categoria }) },
          )
        }
      >
        <input
          className={field}
          placeholder="Categoria (ex.: Conta)"
          required
          minLength={2}
          value={form.categoria}
          onChange={(e) => setForm({ ...form, categoria: e.target.value })}
        />
        <input
          className={field}
          placeholder="Pergunta"
          required
          minLength={3}
          value={form.pergunta}
          onChange={(e) => setForm({ ...form, pergunta: e.target.value })}
        />
        <textarea
          className={`${field} min-h-20`}
          placeholder="Resposta"
          required
          minLength={3}
          value={form.resposta}
          onChange={(e) => setForm({ ...form, resposta: e.target.value })}
        />
        <button type="submit" disabled={create.isPending} className={primaryBtn}>
          <Plus className="size-4" /> Adicionar
        </button>
      </FormCard>

      <SimpleList
        icon={HelpCircle}
        items={(faqQuery.data ?? []).map((f) => ({
          id: f.id,
          title: f.question,
          subtitle: f.category,
        }))}
        onRemove={(id) => remove.mutate(id)}
        empty="Nenhuma pergunta cadastrada"
      />
    </div>
  );
}

function SimpleList({
  icon: Icon,
  items,
  onRemove,
  empty,
}: {
  icon: typeof BookOpen;
  items: { id: number; title: string; subtitle: string }[];
  onRemove: (id: number) => void;
  empty: string;
}) {
  if (items.length === 0) return <EmptyState title={empty} />;
  return (
    <Panel className="divide-y divide-border p-0">
      {items.map((item) => (
        <div
          key={item.id}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3"
        >
          <Icon className="size-4 text-muted-foreground" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{item.title}</p>
            <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
          </div>
          <button
            type="button"
            aria-label={`Remover ${item.title}`}
            className={iconBtn}
            onClick={() => window.confirm(`Remover "${item.title}"?`) && onRemove(item.id)}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
    </Panel>
  );
}
