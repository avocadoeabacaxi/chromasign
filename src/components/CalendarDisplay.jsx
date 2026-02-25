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

  // Get next 4 upcoming events (not live)
  const upcomingEvents = events
    .filter(e => !isEventHappeningNow(e))
    .slice(0, 4);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 to-blue-700 text-white p-8 overflow-auto flex flex-col">
      {/* Live Events - Acontecendo Agora */}
      {liveEvents.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
            <h2 className="text-5xl font-bold text-red-300">AO VIVO AGORA</h2>
            <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
          </div>
          <div className="grid gap-6 grid-cols-1">
            {liveEvents.map((event, idx) => {
              const Icon = getEventIcon(event.summary);
              const attendees = event.attendees || [];
              return (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-red-500 to-red-700 rounded-3xl p-10 shadow-2xl border-4 border-red-400"
                >
                  <div className="text-center mb-6">
                    {Icon && <Icon className="w-20 h-20 mx-auto mb-4 text-white animate-bounce" />}
                    <h3 className="text-5xl font-bold text-white mb-4">{event.summary || "Sem título"}</h3>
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
                                <img src={photo} alt={name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl" />
                              ) : (
                                <div className="w-24 h-24 rounded-full bg-red-800 flex items-center justify-center text-white font-bold text-4xl shadow-xl border-4 border-white">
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
      )}

      {/* Header - Centralizado */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-4 mb-3">
          <Calendar className="w-16 h-16" />
          <h1 className="text-6xl font-bold">Agenda</h1>
          <Calendar className="w-16 h-16" />
        </div>
        <p className="text-3xl text-blue-200">
          {now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Próximos Eventos - 4 Quadrados */}
      <div className="flex-1 grid grid-cols-2 gap-6 mb-8">
        {upcomingEvents.map((event, idx) => {
          const Icon = getEventIcon(event.summary);
          const attendees = event.attendees || [];
          const hasTime = event.start.dateTime;
          return (
            <div
              key={idx}
              className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 flex flex-col justify-between hover:bg-white/20 transition-all"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  {Icon && <Icon className="w-10 h-10 text-blue-300" />}
                  <h3 className="text-4xl font-bold">{event.summary || "Sem título"}</h3>
                </div>
                {hasTime && (
                  <div className="flex items-center gap-3 text-blue-200 mb-4">
                    <Clock className="w-7 h-7" />
                    <span className="text-3xl font-semibold">
                      {formatTime(event.start.dateTime)}
                    </span>
                  </div>
                )}
                <p className="text-2xl text-blue-200 mb-4">
                  {formatDate(event.start.dateTime || event.start.date)}
                </p>
              </div>
              
              {attendees.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/30">
                  <div className="flex items-center gap-3 mb-4">
                    <Users className="w-7 h-7 text-blue-300" />
                    <span className="text-xl font-semibold text-blue-300">Participantes:</span>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {attendees.slice(0, 4).map((attendee, i) => {
                      const rawName = attendee.displayName || attendee.email?.split('@')[0] || 'Convidado';
                      const name = formatName(rawName);
                      const initial = name.charAt(0).toUpperCase();
                      const photo = getAttendeePhoto(rawName);
                      return (
                        <div key={i} className="flex flex-col items-center gap-2">
                          {photo ? (
                            <img src={photo} alt={name} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg" />
                          ) : (
                            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                              {initial}
                            </div>
                          )}
                          <span className="text-lg text-white font-medium text-center">{name}</span>
                        </div>
                      );
                    })}
                    {attendees.length > 4 && (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                          +{attendees.length - 4}
                        </div>
                        <span className="text-lg text-blue-300">outros</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Mensagem de erro ou vazio */}
      {error && (
        <div className="text-center py-12">
          <Calendar className="w-20 h-20 mx-auto mb-4 text-red-300" />
          <p className="text-2xl text-red-200">Erro ao carregar eventos</p>
        </div>
      )}
      {!error && upcomingEvents.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="w-20 h-20 mx-auto mb-4 text-blue-300" />
          <p className="text-2xl text-blue-200">Nenhum evento próximo</p>
        </div>
      )}
    </div>
  );
}