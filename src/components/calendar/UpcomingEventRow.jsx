import React from "react";
import { Calendar, Clock } from "lucide-react";
import UpcomingAttendees from "@/components/calendar/UpcomingAttendees";

export default function UpcomingEventRow({ event, getEventIcon, formatTime, formatDate, ...attendeeHelpers }) {
  const Icon = getEventIcon(event.summary);
  const { dateTime, date } = event.start;
  const attendees = event.attendees || [];

  return (
    <li className="grid flex-1 shrink-0 basis-auto items-center gap-3 rounded-xl border border-agenda-muted/20 bg-agenda-panel px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-x-5 sm:px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,2fr)] xl:gap-x-7 xl:px-7">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:block">
        {dateTime && (
          <time dateTime={dateTime} className="flex items-center gap-2 text-xl font-bold tabular-nums text-agenda-highlight sm:text-3xl xl:text-4xl">
            <Clock className="size-4 shrink-0 sm:size-5" aria-hidden="true" />
            {formatTime(dateTime)}
          </time>
        )}
        <div className="flex items-center gap-2 text-sm font-medium capitalize text-agenda-muted sm:text-base xl:text-lg">
          {!dateTime && <Calendar className="size-4 shrink-0" aria-hidden="true" />}
          <span>{formatDate(dateTime || date)}</span>
        </div>
      </div>
      <h3 className="flex min-w-0 items-center gap-2 text-xl font-semibold leading-tight sm:border-l sm:border-agenda-muted/25 sm:pl-5 sm:text-2xl xl:pl-7 xl:text-3xl">
        {Icon && <Icon className="size-5 shrink-0 text-agenda-highlight xl:size-6" aria-hidden="true" />}
        <span className="min-w-0 break-words">{event.summary || "Sem título"}</span>
      </h3>
      {attendees.length > 0 && <UpcomingAttendees attendees={attendees} {...attendeeHelpers} />}
    </li>
  );
}