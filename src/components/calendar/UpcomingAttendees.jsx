import React from "react";
import { Users } from "lucide-react";

export default function UpcomingAttendees({ attendees, getAttendeePhoto, formatName }) {
  return (
    <div className="min-w-0 border-t border-agenda-muted/25 pt-2 sm:col-start-2 lg:col-start-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0 xl:pl-7">
      <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-agenda-muted xl:text-sm">
        <Users className="size-4" aria-hidden="true" /> Participantes
        {attendees.length > 4 && <span className="normal-case tracking-normal text-agenda-highlight">+{attendees.length - 4} outros</span>}
      </p>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-1">
        {attendees.slice(0, 4).map((attendee, index) => {
          const rawName = attendee.displayName || attendee.email?.split('@')[0] || 'Convidado';
          const name = formatName(rawName);
          const photo = getAttendeePhoto(rawName);
          return (
            <li key={attendee.email || index} className="flex min-w-0 items-center gap-2 text-sm font-medium leading-tight xl:text-base">
              {photo ? <img src={photo} alt="" className="size-6 shrink-0 rounded-full object-cover xl:size-7" /> : (
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-agenda-highlight/20 text-xs font-bold text-agenda-highlight xl:size-7" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
              )}
              <span className="min-w-0 break-words">{name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}