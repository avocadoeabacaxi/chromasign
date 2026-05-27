import React from "react";
import { Calendar, Clock, Users } from "lucide-react";

export default function UpcomingView({ upcomingEvents, error, getEventIcon, getAttendeePhoto, formatName, formatTime, formatDate }) {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 to-blue-700 text-white p-8 flex flex-col overflow-hidden">
      <h2 className="text-4xl font-bold text-center mb-6 flex-shrink-0">
        PRÓXIMOS EVENTOS
      </h2>

      {upcomingEvents.length > 0 && (
        <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
          {upcomingEvents.map((event, idx) => {
            const Icon = getEventIcon(event.summary);
            const attendees = event.attendees || [];
            const hasTime = event.start.dateTime;
            return (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 flex flex-col justify-between overflow-hidden"
              >
                <div className="min-h-0">
                  <div className="flex items-center gap-3 mb-3">
                    {Icon && <Icon className="w-9 h-9 text-blue-300 flex-shrink-0" />}
                    <h3 className="text-3xl font-bold truncate">{event.summary || "Sem título"}</h3>
                  </div>
                  {hasTime && (
                    <div className="flex items-center gap-3 text-blue-200 mb-2">
                      <Clock className="w-6 h-6" />
                      <span className="text-2xl font-semibold">
                        {formatTime(event.start.dateTime)}
                      </span>
                    </div>
                  )}
                  <p className="text-xl text-blue-200">
                    {formatDate(event.start.dateTime || event.start.date)}
                  </p>
                </div>

                {attendees.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/30">
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="w-6 h-6 text-blue-300" />
                      <span className="text-lg font-semibold text-blue-300">Participantes:</span>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {attendees.slice(0, 4).map((attendee, i) => {
                        const rawName = attendee.displayName || attendee.email?.split('@')[0] || 'Convidado';
                        const name = formatName(rawName);
                        const initial = name.charAt(0).toUpperCase();
                        const photo = getAttendeePhoto(rawName);
                        return (
                          <div key={i} className="flex flex-col items-center gap-1">
                            {photo ? (
                              <img src={photo} alt={name} className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-lg" />
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                                {initial}
                              </div>
                            )}
                            <span className="text-sm text-white font-medium text-center">{name}</span>
                          </div>
                        );
                      })}
                      {attendees.length > 4 && (
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                            +{attendees.length - 4}
                          </div>
                          <span className="text-sm text-blue-300">outros</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {error && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Calendar className="w-20 h-20 mx-auto mb-4 text-red-300" />
            <p className="text-2xl text-red-200">Erro ao carregar eventos</p>
          </div>
        </div>
      )}
      {!error && upcomingEvents.length === 0 && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Calendar className="w-20 h-20 mx-auto mb-4 text-blue-300" />
            <p className="text-2xl text-blue-200">Nenhum evento próximo</p>
          </div>
        </div>
      )}
    </div>
  );
}