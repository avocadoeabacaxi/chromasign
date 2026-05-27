import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Cake } from "lucide-react";
import confetti from "canvas-confetti";

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const monthThemes = {
  0:  { from: "#0ea5e9", to: "#0284c7", emoji: "☀️" },
  1:  { from: "#f59e0b", to: "#10b981", emoji: "🎭" },
  2:  { from: "#f97316", to: "#fbbf24", emoji: "🍂" },
  3:  { from: "#a855f7", to: "#ec4899", emoji: "🐰" },
  4:  { from: "#f43f5e", to: "#fb7185", emoji: "🌸" },
  5:  { from: "#ef4444", to: "#f59e0b", emoji: "🌽" },
  6:  { from: "#6366f1", to: "#3b82f6", emoji: "❄️" },
  7:  { from: "#0369a1", to: "#0891b2", emoji: "👔" },
  8:  { from: "#22c55e", to: "#84cc16", emoji: "🦋" },
  9:  { from: "#ea580c", to: "#7c3aed", emoji: "🎃" },
  10: { from: "#ca8a04", to: "#16a34a", emoji: "✊" },
  11: { from: "#dc2626", to: "#16a34a", emoji: "🎄" },
};

function BirthdayCard({ birthday, isToday, size }) {
  const birthDate = new Date(birthday.birth_date + 'T00:00:00');
  const day = birthDate.getDate();
  const monthName = monthNames[birthDate.getMonth()];

  return (
    <div
      className={`relative flex flex-col items-center rounded-3xl overflow-hidden shadow-2xl border-4 transition-transform duration-500 ${
        isToday ? 'border-yellow-400 scale-105' : 'border-white/20'
      }`}
      style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(12px)' }}
    >
      {/* Photo */}
      <div className="w-full aspect-square overflow-hidden">
        {birthday.photo_url ? (
          <img src={birthday.photo_url} alt={birthday.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white/10">
            <Cake className="text-white/40" style={{ width: '40%', height: '40%' }} />
          </div>
        )}
        {/* gradient overlay on photo */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      </div>

      {/* Info */}
      <div className="absolute bottom-0 left-0 right-0 px-3 pb-4 pt-2 text-center">
        <p className="text-white font-black leading-tight drop-shadow-lg" style={{ fontSize: size === 'lg' ? '1.5rem' : '1.1rem' }}>
          {birthday.name}
        </p>

        {/* Date badge */}
        <div
          className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full font-bold text-slate-900 shadow-lg"
          style={{
            background: isToday ? '#facc15' : 'rgba(255,255,255,0.9)',
            fontSize: size === 'lg' ? '1rem' : '0.8rem',
          }}
        >
          <Cake style={{ width: '0.9em', height: '0.9em' }} />
          <span>{day} de {monthName}</span>
        </div>

        {isToday && (
          <div className="mt-2 flex justify-center">
            <span className="bg-yellow-400 text-yellow-900 font-black px-4 py-1 rounded-full text-sm animate-bounce shadow-lg">
              🎉 HOJE! 🎉
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BirthdayDisplay() {
  const [birthdays, setBirthdays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);
  const [showingUpcoming, setShowingUpcoming] = useState(false);

  const currentMonth = new Date().getMonth();
  const today = new Date().getDate();

  const displayMonth = birthdays.length > 0
    ? new Date(birthdays[0].birth_date + 'T00:00:00').getMonth()
    : currentMonth;
  const theme = monthThemes[displayMonth];

  const fetchBirthdays = async () => {
    const all = await base44.entities.Birthday.list();

    const month = all.filter(b => {
      const d = new Date(b.birth_date + 'T00:00:00');
      return d.getMonth() === currentMonth;
    }).sort((a, b) => {
      return new Date(a.birth_date + 'T00:00:00').getDate() - new Date(b.birth_date + 'T00:00:00').getDate();
    });

    let list = month;
    let upcoming = false;

    if (month.length === 0) {
      // Sem aniversariantes este mês — buscar os próximos
      upcoming = true;
      const withNextDate = all.map(b => {
        const d = new Date(b.birth_date + 'T00:00:00');
        const next = new Date(new Date().getFullYear(), d.getMonth(), d.getDate());
        if (next < new Date(new Date().getFullYear(), currentMonth, today)) {
          next.setFullYear(next.getFullYear() + 1);
        }
        return { b, next };
      }).sort((a, b) => a.next - b.next);

      // Pega só os do próximo mês com aniversariante
      if (withNextDate.length > 0) {
        const nextMonth = withNextDate[0].next.getMonth();
        list = withNextDate.filter(x => x.next.getMonth() === nextMonth).map(x => x.b);
      }
    }

    const hasToday = list.some(b => {
      const d = new Date(b.birth_date + 'T00:00:00');
      return d.getMonth() === currentMonth && d.getDate() === today;
    });
    if (hasToday) launchFireworks();

    setBirthdays(list);
    setShowingUpcoming(upcoming);
    setLoading(false);
    setTimeout(() => setVisible(true), 100);
  };

  const launchFireworks = () => {
    const end = Date.now() + 12000;
    const interval = setInterval(() => {
      if (Date.now() > end) return clearInterval(interval);
      confetti({
        particleCount: 60,
        startVelocity: 35,
        spread: 360,
        origin: { x: Math.random(), y: Math.random() - 0.2 },
        colors: ['#FFD700', '#FF69B4', '#87CEEB', '#98FB98', '#DDA0DD']
      });
    }, 500);
  };

  useEffect(() => {
    fetchBirthdays();
    const interval = setInterval(fetchBirthdays, 60000);
    return () => clearInterval(interval);
  }, []);

  const gridCols = birthdays.length === 1 ? 'grid-cols-1' :
    birthdays.length === 2 ? 'grid-cols-2' :
    birthdays.length <= 4 ? 'grid-cols-2 md:grid-cols-4' :
    birthdays.length <= 6 ? 'grid-cols-3' : 'grid-cols-4';

  const cardSize = birthdays.length <= 2 ? 'lg' : 'sm';

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden relative"
      style={{
        background: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`
      }}
    >
      {/* Animated blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20 animate-pulse" style={{ background: 'white' }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-20 animate-pulse" style={{ background: 'white', animationDelay: '1.5s' }} />
      </div>

      {/* Header */}
      <div
        className="relative z-10 flex items-center justify-center gap-4 py-6 shrink-0"
        style={{ background: 'rgba(0,0,0,0.25)' }}
      >
        <span className="text-5xl">{theme.emoji}</span>
        <div className="text-center">
          <h1 className="text-4xl font-black text-white drop-shadow-xl tracking-wide">
            🎂 {showingUpcoming ? 'Próximos Aniversários' : 'Aniversários'} de {monthNames[displayMonth]}
          </h1>
          {birthdays.length === 0 && !loading && (
            <p className="text-white/70 text-lg mt-1">Nenhum aniversariante cadastrado</p>
          )}
        </div>
        <span className="text-5xl">{theme.emoji}</span>
      </div>

      {/* Cards */}
      <div className="relative z-10 flex-1 min-h-0 p-6 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Cake className="w-20 h-20 text-white animate-bounce opacity-60" />
          </div>
        ) : (
          <div
            className={`grid ${gridCols} gap-4 h-full transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
            style={{ transition: 'opacity 0.7s ease, transform 0.7s ease' }}
          >
            {birthdays.map((b) => {
              const isToday = new Date(b.birth_date + 'T00:00:00').getDate() === today;
              return <BirthdayCard key={b.id} birthday={b} isToday={isToday} size={cardSize} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
}