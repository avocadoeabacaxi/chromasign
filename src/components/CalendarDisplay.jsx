import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Calendar, Mic, Video } from "lucide-react";
import LiveView from "./calendar/LiveView";
import UpcomingView from "./calendar/UpcomingView";

const ATTENDEE_PHOTOS = {
  'gabriel': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/c00e4e42b_Gabriel.jpg',
  'dani': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/13523d07b_Dani.png',
  'ludimila': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/f9cf10744_Ludimila.png',
  'pedro': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/fc8422162_Pedro.png',
  'pedronaves': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/8368733a8_PedroNaves.png',
  'pedro naves': 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699cdedf90a336ec924bee9d/8368733a8_PedroNaves.png'
};

const PAGE_DURATION_MS = 30000;

export default function CalendarDisplay() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLive, setShowLive] = useState(true);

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
    const interval = setInterval(loadEvents, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadEvents = async () => {
    try {
      const response = await base44.functions.invoke('getCalendarEvents');
      const eventsList = response.data?.events || [];
      setEvents(eventsList);
      setError(null);
    } catch (error) {
      console.error("Erro ao carregar eventos:", error);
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

  const liveEvents = events.filter(isEventHappeningNow);
  const upcomingEvents = events.filter(e => !isEventHappeningNow(e)).slice(0, 4);
  const hasLive = liveEvents.length > 0;

  useEffect(() => {
    if (!hasLive) {
      setShowLive(false);
      return;
    }
    setShowLive(true);
    const interval = setInterval(() => {
      setShowLive(prev => !prev);
    }, PAGE_DURATION_MS);
    return () => clearInterval(interval);
  }, [hasLive]);

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-700 text-white">
        <div className="text-center">
          <Calendar className="w-16 h-16 mx-auto mb-4 animate-pulse" />
          <p className="text-xl">Carregando agenda...</p>
        </div>
      </div>
    );
  }

  const helpers = { getEventIcon, getAttendeePhoto, formatName, formatTime, formatDate };

  if (hasLive && showLive) {
    return <LiveView liveEvents={liveEvents} {...helpers} />;
  }

  return <UpcomingView upcomingEvents={upcomingEvents} error={error} {...helpers} />;
}