import React from "react";
import { Calendar, CalendarX } from "lucide-react";
import UpcomingEventRow from "@/components/calendar/UpcomingEventRow";

export default function UpcomingView({ upcomingEvents, error, ...helpers }) {
  const StateIcon = error ? CalendarX : Calendar;

  return (
    <section className="flex h-screen w-full flex-col overflow-hidden bg-agenda text-agenda-foreground" aria-labelledby="upcoming-heading">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col min-h-0 px-4 py-5 sm:px-8 sm:py-6 xl:px-12 xl:py-9">
        <header className="mb-4 flex shrink-0 items-center gap-4 border-b border-agenda-muted/25 pb-4 sm:mb-5 sm:pb-5 xl:mb-7">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-agenda-highlight text-agenda sm:size-14 xl:size-16">
            <Calendar className="size-6 sm:size-8" aria-hidden="true" />
          </span>
          <h2 id="upcoming-heading" className="text-3xl font-bold leading-none tracking-tight sm:text-5xl xl:text-6xl">Próximos eventos</h2>
        </header>
        {upcomingEvents.length > 0 && (
          <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto xl:gap-4">
            {upcomingEvents.map((event, idx) => <UpcomingEventRow key={event.id || idx} event={event} {...helpers} />)}
          </ol>
        )}
        {(error || upcomingEvents.length === 0) && (
          <div className="grid flex-1 place-items-center text-center" role={error ? "alert" : undefined}>
            <div className={error ? "text-destructive" : "text-agenda-muted"}>
              <StateIcon className="mx-auto mb-4 size-12" aria-hidden="true" />
              <p className="text-xl font-semibold sm:text-2xl">{error ? "Erro ao carregar eventos" : "Nenhum evento próximo"}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}