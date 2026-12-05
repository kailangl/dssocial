import { useMemo, useState } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/QueryState";
import { IconBadge, Panel, SectionTitle } from "@/components/ui-kit";
import { formatDate } from "@/lib/format";
import { useEvents } from "@/lib/queries";
import type { EventItem } from "@/types";

const weekDays = ["D", "S", "T", "Q", "Q", "S", "S"];

function MiniCalendar({ month, events }: { month: Date; events: EventItem[] }) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const offset = new Date(year, m, 1).getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const marked = new Set(
    events
      .filter((e) => e.date.getFullYear() === year && e.date.getMonth() === m)
      .map((e) => e.date.getDate()),
  );
  const rawLabel = month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);

  return (
    <Panel className="space-y-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <IconBadge icon={CalendarDays} tone="primary" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground">Dias com eventos destacados</p>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
        {weekDays.map((day, index) => (
          <span key={`${day}-${index}`} className="py-1 font-semibold">
            {day}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const active = marked.has(day);
          return (
            <span
              key={day}
              className={`grid aspect-square place-items-center rounded-lg text-xs ${
                active
                  ? "bg-primary/15 font-semibold text-primary-light ring-1 ring-primary/30"
                  : "text-muted-foreground"
              }`}
            >
              {day}
            </span>
          );
        })}
      </div>
    </Panel>
  );
}

function EventCard({ event, onOpen }: { event: EventItem; onOpen: (event: EventItem) => void }) {
  return (
    <Panel hover className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
      <IconBadge icon={CalendarDays} tone={event.upcoming ? "primary" : "muted"} />
      <div className="min-w-0 space-y-3">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold">{event.title}</h3>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{event.description}</p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
              event.upcoming ? "bg-primary/12 text-primary-light" : "bg-muted text-muted-foreground"
            }`}
          >
            {event.upcoming ? "Próximo" : "Realizado"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" /> {formatDate(event.date)}
            {event.hour ? ` • ${event.hour}` : ""}
          </span>
          {event.place ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" /> {event.place}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onOpen(event)}
          className="rounded-xl border border-border px-4 py-2 text-xs font-semibold transition-colors hover:border-primary/50 hover:text-primary-light"
        >
          Ver detalhes
        </button>
      </div>
    </Panel>
  );
}

export function EventsPage() {
  const [selected, setSelected] = useState<EventItem | null>(null);
  const eventsQuery = useEvents();
  const events = useMemo(() => eventsQuery.data ?? [], [eventsQuery.data]);
  const upcoming = events
    .filter((e) => e.upcoming)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const past = events
    .filter((e) => !e.upcoming)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  if (eventsQuery.isLoading) return <LoadingState label="Carregando eventos..." />;
  if (eventsQuery.error)
    return <ErrorState error={eventsQuery.error} onRetry={() => void eventsQuery.refetch()} />;

  const calendarMonth = upcoming[0]?.date ?? new Date();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Eventos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Oficinas e encontros abertos à comunidade, na escola e online.
        </p>
      </div>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <MiniCalendar month={calendarMonth} events={upcoming} />
        <div className="min-w-0">
          <SectionTitle
            title="Próximos eventos"
            subtitle={`${upcoming.length} evento(s) agendado(s)`}
          />
          {upcoming.length === 0 ? (
            <EmptyState title="Nenhum evento agendado">
              Novos eventos aparecem aqui quando forem publicados.
            </EmptyState>
          ) : (
            <div className="grid gap-4">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} onOpen={setSelected} />
              ))}
            </div>
          )}
        </div>
      </section>

      {past.length > 0 ? (
        <section>
          <SectionTitle
            title="Eventos anteriores"
            subtitle="Histórico de encontros já realizados"
          />
          <div className="grid gap-4 lg:grid-cols-2">
            {past.map((event) => (
              <EventCard key={event.id} event={event} onOpen={setSelected} />
            ))}
          </div>
        </section>
      ) : null}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
            <DialogDescription>{selected?.description}</DialogDescription>
          </DialogHeader>
          {selected?.imageUrl ? (
            <img
              src={selected.imageUrl}
              alt=""
              className="max-h-56 w-full rounded-xl object-cover"
            />
          ) : null}
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" />
              {selected
                ? formatDate(selected.date, {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : ""}
              {selected?.hour ? ` • ${selected.hour}` : ""}
            </p>
            {selected?.place ? (
              <p className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0" /> {selected.place}
              </p>
            ) : null}
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0" />{" "}
              {selected?.upcoming ? "Próximo evento" : "Evento realizado"}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
