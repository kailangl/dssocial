import { useEffect, useMemo, useRef, useState } from "react";
import { Award, Clock, Download, Eye, Hash } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/QueryState";
import { IconBadge, Panel, ProgressBar, SectionTitle, StatCard } from "@/components/ui-kit";
import { categoryIcon, formatDate, formatMinutes } from "@/lib/format";
import { useProfile } from "@/lib/profile";
import { useCertificates, useCourses } from "@/lib/queries";
import type { CertificateItem } from "@/types";
import {
  A4_LANDSCAPE_PX,
  buildCertificateHtml,
  printCertificate,
  type CertificateData,
} from "./certificateDocument";

/** Dados reais do certificado: nome do perfil, título do curso e data de emissão. */
const certificateData = (certificate: CertificateItem, studentName: string): CertificateData => ({
  studentName,
  course: certificate.course,
  completedAt: certificate.issuedAt,
});

/** Mostra a folha A4 real do certificado, reduzida para caber na largura disponível. */
function CertificatePreview({ data }: { data: CertificateData }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const html = useMemo(() => buildCertificateHtml(data), [data]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const update = () => setScale(box.clientWidth / A4_LANDSCAPE_PX.width);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className="relative w-full overflow-hidden rounded-xl border border-border bg-white shadow-lg"
      style={{ aspectRatio: `${A4_LANDSCAPE_PX.width} / ${A4_LANDSCAPE_PX.height}` }}
    >
      <iframe
        title="Pré-visualização do certificado"
        srcDoc={html}
        tabIndex={-1}
        className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
        style={{
          width: A4_LANDSCAPE_PX.width,
          height: A4_LANDSCAPE_PX.height,
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
}

export function CertificatesPage() {
  const { profile } = useProfile();
  const certificatesQuery = useCertificates();
  const coursesQuery = useCourses();
  const [selected, setSelected] = useState<CertificateItem | null>(null);

  if (certificatesQuery.isLoading || coursesQuery.isLoading) {
    return <LoadingState label="Carregando certificados..." />;
  }
  if (certificatesQuery.error || coursesQuery.error) {
    return (
      <ErrorState
        error={certificatesQuery.error ?? coursesQuery.error}
        onRetry={() => {
          void certificatesQuery.refetch();
          void coursesQuery.refetch();
        }}
      />
    );
  }

  const certificates = certificatesQuery.data ?? [];
  const courses = coursesQuery.data ?? [];
  const certifiedIds = new Set(certificates.map((c) => c.courseId));
  const pending = courses.filter((c) => !certifiedIds.has(c.id) && c.progress > 0);
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const totalMinutes = certificates.reduce(
    (sum, c) => sum + (courseById.get(c.courseId)?.totalMinutes ?? 0),
    0,
  );
  const hoursOf = (c: CertificateItem) => {
    const minutes = courseById.get(c.courseId)?.totalMinutes ?? 0;
    return minutes ? formatMinutes(minutes) : "";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Certificados</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Veja os certificados que você conquistou.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Award}
          value={String(certificates.length)}
          label="Certificados disponíveis"
          tone="primary"
        />
        <StatCard
          icon={Clock}
          value={formatMinutes(totalMinutes)}
          label="Carga horária certificada"
          tone="success"
        />
        <StatCard icon={Hash} value={String(pending.length)} label="Em andamento" tone="purple" />
      </div>

      <section>
        <SectionTitle title="Meus Certificados" subtitle="Disponíveis para visualizar e baixar" />
        {certificates.length === 0 ? (
          <EmptyState title="Você ainda não possui certificados">
            Conclua todas as aulas de um curso para receber o certificado automaticamente.
          </EmptyState>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {certificates.map((certificate) => (
              <Panel key={certificate.id} hover className="space-y-4">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                  <IconBadge
                    icon={categoryIcon(courseById.get(certificate.courseId)?.category)}
                    tone="primary"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold">{certificate.course}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Emitido em {formatDate(certificate.issuedAt)}
                      {hoursOf(certificate) ? ` • ${hoursOf(certificate)}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-success/12 px-3 py-1 text-xs font-medium text-success">
                    Disponível
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-2/60 px-3 py-2 text-xs text-muted-foreground">
                  <Hash className="size-3.5 shrink-0" />
                  <span className="truncate">Código de validação: {certificate.code}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelected(certificate)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50 hover:text-primary-light"
                  >
                    <Eye className="size-4" strokeWidth={1.75} /> Visualizar
                  </button>
                  <button
                    type="button"
                    onClick={() => printCertificate(certificateData(certificate, profile.name))}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light"
                  >
                    <Download className="size-4" strokeWidth={1.75} /> Baixar
                  </button>
                </div>
              </Panel>
            ))}
          </div>
        )}
      </section>

      {pending.length > 0 ? (
        <section>
          <SectionTitle
            title="Ainda não disponíveis"
            subtitle="Continue seus cursos para conquistar novos certificados."
          />
          <Panel className="divide-y divide-border p-0">
            {pending.map((course) => (
              <div key={course.id} className="space-y-3 px-5 py-4">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <IconBadge icon={categoryIcon(course.category)} tone="muted" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{course.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {course.hours} • carga horária prevista
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-primary-light">
                    {course.progress}%
                  </span>
                </div>
                <ProgressBar value={course.progress} />
                <p className="text-xs text-muted-foreground">
                  Faltam {100 - course.progress}% para liberar este certificado.
                </p>
              </div>
            ))}
          </Panel>
        </section>
      ) : null}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[95vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Certificado de conclusão</DialogTitle>
            <DialogDescription>{selected?.course ?? "Evolua Digital"}</DialogDescription>
          </DialogHeader>
          {selected ? (
            <div className="space-y-4">
              <CertificatePreview data={certificateData(selected, profile.name)} />
              <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-muted-foreground">
                  Código de validação: {selected.code}
                </p>
                <button
                  type="button"
                  onClick={() => printCertificate(certificateData(selected, profile.name))}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-light"
                >
                  <Download className="size-4" /> Baixar PDF / imprimir
                </button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
