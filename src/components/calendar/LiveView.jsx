import React from "react";
import { Clock, Users } from "lucide-react";

export default function LiveView({ liveEvents, getEventIcon, getAttendeePhoto, formatName, formatTime }) {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 to-blue-700 text-white p-8 flex flex-col">
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
        <h2 className="text-5xl font-bold text-red-300">AO VIVO AGORA</h2>
        <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
      </div>
      <div className="flex-1 grid gap-6 grid-cols-1 overflow-hidden">
        {liveEvents.map((event, idx) => {
          const Icon = getEventIcon(event.summary);
          const attendees = event.attendees || [];
          return (
            <div
              key={idx}
              className="bg-gradient-to-br from-red-500 to-red-700 rounded-3xl p-10 shadow-2xl border-4 border-red-400 flex flex-col justify-center"
            >
              <div className="text-center mb-6">
                {Icon && <Icon className="w-20 h-20 mx-auto mb-4 text-white animate-bounce" />}
                <h3 className="text-6xl font-bold text-white mb-4">{event.summary || "Sem título"}</h3>
                <div className="flex items-center justify-center gap-3 text-red-100">
                  <Clock className="w-8 h-8" />
                  <span className="text-3xl font-semibold">
                    {formatTime(event.start.dateTime)} - {formatTime(event.end.dateTime)}
                  </span>
                </div>
              </div>
              {attendees.length > 0 && (
                <div className="pt-6 border-t-4 border-red-400">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <Users className="w-8 h-8 text-white" />
                    <span className="text-2xl font-bold text-white">Participantes</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-6">
                    {attendees.map((attendee, i) => {
                      const rawName = attendee.displayName || attendee.email?.split('@')[0] || 'Convidado';
                      const name = formatName(rawName);
                      const initial = name.charAt(0).toUpperCase();
                      const photo = getAttendeePhoto(rawName);
                      return (
                        <div key={i} className="flex flex-col items-center gap-3">
                          {photo ? (
                            <img src={photo} alt={name} className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-xl" />
                          ) : (
                            <div className="w-28 h-28 rounded-full bg-red-800 flex items-center justify-center text-white font-bold text-5xl shadow-xl border-4 border-white">
                              {initial}
                            </div>
                          )}
                          <span className="text-xl text-white font-bold text-center">{name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}