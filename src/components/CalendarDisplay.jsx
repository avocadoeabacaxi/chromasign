import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, Clock, MapPin } from "lucide-react";

export default function CalendarDisplay() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
                              <h3 className="text-2xl font-semibold mb-2">{event.summary || "Sem título"}</h3>
                              {event.description && (
                                <p className="text-blue-100 mb-3 line-clamp-2">{event.description}</p>
                              )}
                              {event.location && (
                                <div className="flex items-center gap-2 text-blue-200">
                                  <MapPin className="w-5 h-5" />
                                  <span>{event.location}</span>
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