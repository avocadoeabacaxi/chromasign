import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, Clock, MapPin, Mic, Video, Users } from "lucide-react";

const ATTENDEE_PHOTOS = {
  'gabriel': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/c00e4e42b_Gabriel.jpg',
  'dani': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/13523d07b_Dani.png',
  'ludimila': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/f9cf10744_Ludimila.png',
  'pedro': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/fc8422162_Pedro.png',
  'pedronaves': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/8368733a8_PedroNaves.png',
  'pedro naves': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/8368733a8_PedroNaves.png'
};

export default function CalendarDisplay() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getAttendeePhoto = (name) => {
    const normalizedName = name.toLowerCase().replace(/\s+/g, '');
    return ATTENDEE_PHOTOS[normalizedName] || ATTENDEE_PHOTOS[name.toLowerCase()] || null;
  };

  const formatName = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  useEffect(() => {
    loadEvents();
    const interval = setInterval(loadEvents, 60000); // Atualiza a cada minuto
    return () => clearInterval(interval);
  }, []);

  const loadEvents = async () => {
    try {
      console.log("Iniciando busca de eventos...");
      const response = await base44.functions.invoke('getCalendarEvents');
      console.log("Resposta completa:", response);
      console.log("response.data:", response.data);
      
      const eventsList = response.data?.events || [];
      console.log("Lista de eventos:", eventsList);
      console.log("Número de eventos:", eventsList.length);
      
      setEvents(eventsList);
      setError(null);
    } catch (error) {
      console.error("Erro ao carregar eventos:", error);
      console.error("Detalhes do erro:", error.message);
      setError(error.message);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Hoje";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Amanhã";
    } else {
      return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const isEventHappeningNow = (event) => {
    if (!event.start.dateTime || !event.end.dateTime) return false;
    const now = new Date();
    const start = new Date(event.start.dateTime);
    const end = new Date(event.end.dateTime);
    return now >= start && now <= end;
  };

  const getEventIcon = (summary) => {
    const lowerSummary = (summary || '').toLowerCase();
    if (lowerSummary.includes('podcast')) return Mic;
    if (lowerSummary.includes('captação') || lowerSummary.includes('gravação')) return Video;
    return null;
  };

  const groupEventsByDay = () => {
    const grouped = {};
    events.forEach(event => {
      const startDate = event.start.dateTime || event.start.date;
      const dayKey = new Date(startDate).toDateString();
      if (!grouped[dayKey]) {
        grouped[dayKey] = [];
      }
      grouped[dayKey].push(event);
    });
    return grouped;
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-700 text-white">
        <div className="text-center">
          <Calendar className="w-16 h-16 mx-auto mb-4 animate-pulse" />
          <p className="text-xl">Carregando agenda...</p>
        </div>
      </div>
    );
  }

  const groupedEvents = groupEventsByDay();
  const now = new Date();
  const liveEvents = events.filter(isEventHappeningNow);

  return (
    <div className="w-full h-full bg-gradient-to-br from-blue-900 to-blue-700 text-white p-12 overflow-auto">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <Calendar className="w-12 h-12" />
            <h1 className="text-5xl font-bold">Agenda</h1>
          </div>
          <p className="text-2xl text-blue-200">
            {now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Live Events - Happening Now */}
        {liveEvents.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <h2 className="text-4xl font-bold text-red-300">AO VIVO AGORA</h2>
            </div>
            <div className={`grid gap-6 ${liveEvents.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {liveEvents.map((event, idx) => {
                const Icon = getEventIcon(event.summary);
                const attendees = event.attendees || [];
                return (
                  <div
                    key={idx}
                    className="bg-gradient-to-br from-red-500 to-red-700 rounded-3xl p-8 shadow-2xl border-4 border-red-400 animate-pulse"
                  >
                    <div className="flex items-start gap-6">
                      {Icon && (
                        <div className="flex-shrink-0">
                          <Icon className="w-16 h-16 text-white animate-bounce" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-3xl font-bold mb-3 text-white">{event.summary || "Sem título"}</h3>
                        <div className="flex items-center gap-3 text-red-100 mb-4">
                          <Clock className="w-5 h-5" />
                          <span className="text-xl">
                            {formatTime(event.start.dateTime)} - {formatTime(event.end.dateTime)}
                          </span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2 text-red-100 mb-4">
                            <MapPin className="w-5 h-5" />
                            <span className="text-lg">{event.location}</span>
                          </div>
                        )}
                        {attendees.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-red-400">
                            <div className="flex items-center gap-2 mb-3">
                              <Users className="w-5 h-5 text-red-200" />
                              <span className="text-sm font-semibold text-red-200">Participantes:</span>
                            </div>
                            <div className="flex flex-wrap gap-3">
                              {attendees.slice(0, 5).map((attendee, i) => {
                                const rawName = attendee.displayName || attendee.email?.split('@')[0] || 'Convidado';
                                const name = formatName(rawName);
                                const initial = name.charAt(0).toUpperCase();
                                const photo = getAttendeePhoto(rawName);
                                return (
                                  <div key={i} className="flex items-center gap-2 bg-red-600/40 px-3 py-2 rounded-full">
                                    {photo ? (
                                      <img src={photo} alt={name} className="w-8 h-8 rounded-full object-cover border-2 border-white" />
                                    ) : (
                                      <div className="w-8 h-8 rounded-full bg-red-800 flex items-center justify-center text-white font-bold text-sm">
                                        {initial}
                                      </div>
                                    )}
                                    <span className="text-sm text-white font-medium">{name}</span>
                                  </div>
                                );
                              })}
                              {attendees.length > 5 && (
                                <div className="flex items-center gap-2 bg-red-600/40 px-3 py-2 rounded-full">
                                  <div className="w-8 h-8 rounded-full bg-red-800 flex items-center justify-center text-white font-bold text-sm">
                                    +{attendees.length - 5}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Events by day */}
        {error ? (
          <div className="text-center py-20">
            <Calendar className="w-24 h-24 mx-auto mb-6 text-red-300" />
            <p className="text-3xl text-red-200">Erro ao carregar eventos</p>
            <p className="text-lg text-red-300 mt-2">{error}</p>
          </div>
        ) : Object.entries(groupedEvents).length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="w-24 h-24 mx-auto mb-6 text-blue-300" />
            <p className="text-3xl text-blue-200">Nenhum evento nos próximos dias</p>
            <p className="text-sm text-blue-300 mt-2">Total de eventos: {events.length}</p>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(groupedEvents).map(([dayKey, dayEvents]) => {
              const dayDate = new Date(dayKey);
              return (
                <div key={dayKey}>
                  <h2 className="text-3xl font-bold mb-6 text-blue-200">
                    {formatDate(dayDate)}
                  </h2>
                  <div className="space-y-4">
                    {dayEvents.map((event, idx) => {
                      const hasTime = event.start.dateTime;
                      const isLive = isEventHappeningNow(event);
                      const Icon = getEventIcon(event.summary);
                      const attendees = event.attendees || [];
                      
                      if (isLive) return null; // Skip if already shown in live section
                      
                      return (
                        <div
                          key={idx}
                          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 hover:bg-white/20 transition-all"
                        >
                          <div className="flex items-start gap-6">
                            {hasTime && (
                              <div className="flex-shrink-0 text-center">
                                <div className="bg-blue-500 rounded-xl p-4 min-w-[100px]">
                                  <div className="text-3xl font-bold">{formatTime(event.start.dateTime)}</div>
                                  {event.end.dateTime && (
                                    <div className="text-sm text-blue-200">
                                      até {formatTime(event.end.dateTime)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                {Icon && <Icon className="w-6 h-6 text-blue-300 animate-pulse" />}
                                <h3 className="text-2xl font-semibold">{event.summary || "Sem título"}</h3>
                              </div>
                              {event.description && (
                                <p className="text-blue-100 mb-3 line-clamp-2">{event.description}</p>
                              )}
                              {event.location && (
                                <div className="flex items-center gap-2 text-blue-200 mb-3">
                                  <MapPin className="w-5 h-5" />
                                  <span>{event.location}</span>
                                </div>
                              )}
                              {attendees.length > 0 && (
                                <div className="mt-3 pt-3 border-t border-white/20">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Users className="w-4 h-4 text-blue-300" />
                                    <span className="text-xs font-semibold text-blue-300">Participantes:</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {attendees.slice(0, 4).map((attendee, i) => {
                                      const rawName = attendee.displayName || attendee.email?.split('@')[0] || 'Convidado';
                                      const name = formatName(rawName);
                                      const initial = name.charAt(0).toUpperCase();
                                      const photo = getAttendeePhoto(rawName);
                                      return (
                                        <div key={i} className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-full">
                                          {photo ? (
                                            <img src={photo} alt={name} className="w-6 h-6 rounded-full object-cover border border-white" />
                                          ) : (
                                            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                                              {initial}
                                            </div>
                                          )}
                                          <span className="text-xs text-blue-200">{name}</span>
                                        </div>
                                      );
                                    })}
                                    {attendees.length > 4 && (
                                      <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-full">
                                        <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
                                          +{attendees.length - 4}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}