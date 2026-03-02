import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Cake } from "lucide-react";
import confetti from "canvas-confetti";

// Temas animados por mês
const monthThemes = {
  0: { // Janeiro - Verão/Praia
    gradient: "from-sky-400 via-blue-500 to-cyan-400",
    animation: "animate-gradient-x",
    emoji: "☀️🏖️"
  },
  1: { // Fevereiro - Carnaval
    gradient: "from-yellow-400 via-green-500 to-blue-500",
    animation: "animate-gradient-xy",
    emoji: "🎭🎉"
  },
  2: { // Março - Outono
    gradient: "from-orange-600 via-amber-500 to-yellow-500",
    animation: "animate-gradient-x",
    emoji: "🍂🍁"
  },
  3: { // Abril - Páscoa
    gradient: "from-pink-400 via-purple-400 to-yellow-300",
    animation: "animate-gradient-xy",
    emoji: "🐰🥚"
  },
  4: { // Maio - Flores
    gradient: "from-pink-500 via-rose-400 to-red-400",
    animation: "animate-gradient-x",
    emoji: "🌸🌺"
  },
  5: { // Junho - Festas Juninas
    gradient: "from-orange-500 via-red-600 to-yellow-500",
    animation: "animate-gradient-xy",
    emoji: "🌽🎪"
  },
  6: { // Julho - Inverno
    gradient: "from-blue-600 via-indigo-500 to-purple-500",
    animation: "animate-gradient-x",
    emoji: "❄️☃️"
  },
  7: { // Agosto - Dia dos Pais
    gradient: "from-blue-700 via-cyan-600 to-teal-500",
    animation: "animate-gradient-xy",
    emoji: "👔💙"
  },
  8: { // Setembro - Primavera
    gradient: "from-green-400 via-emerald-500 to-lime-400",
    animation: "animate-gradient-x",
    emoji: "🌿🦋"
  },
  9: { // Outubro - Halloween
    gradient: "from-orange-600 via-purple-700 to-black",
    animation: "animate-gradient-xy",
    emoji: "🎃👻"
  },
  10: { // Novembro - Consciência Negra
    gradient: "from-yellow-500 via-green-600 to-red-600",
    animation: "animate-gradient-x",
    emoji: "✊🏿💛"
  },
  11: { // Dezembro - Natal
    gradient: "from-red-600 via-green-600 to-red-600",
    animation: "animate-gradient-xy",
    emoji: "🎄🎅"
  }
};

const monthNames = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export default function BirthdayDisplay() {
  const [birthdays, setBirthdays] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBirthdays = async () => {
    const allBirthdays = await base44.entities.Birthday.list();
    const currentMonth = new Date().getMonth();
    const today = new Date().getDate();
    
    const monthBirthdays = allBirthdays.filter(b => {
      const birthDate = new Date(b.birth_date + 'T00:00:00');
      return birthDate.getMonth() === currentMonth;
    });

    // Verificar se tem aniversariante hoje para fogos
    const hasBirthdayToday = monthBirthdays.some(b => {
      const birthDate = new Date(b.birth_date + 'T00:00:00');
      return birthDate.getDate() === today;
    });

    if (hasBirthdayToday) {
      launchFireworks();
    }

    setBirthdays(monthBirthdays);
    setLoading(false);
  };

  const launchFireworks = () => {
    const duration = 15 * 1000;
    const animationEnd = Date.now() + duration;
    
    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50;
      
      confetti({
        particleCount,
        startVelocity: 30,
        spread: 360,
        origin: {
          x: Math.random(),
          y: Math.random() - 0.2
        },
        colors: ['#FFD700', '#FF69B4', '#87CEEB', '#98FB98', '#DDA0DD']
      });
    }, 400);
  };

  useEffect(() => {
    fetchBirthdays();
    const interval = setInterval(fetchBirthdays, 60000);
    return () => clearInterval(interval);
  }, []);

  const currentMonth = new Date().getMonth();
  const theme = monthThemes[currentMonth];
  const title = birthdays.length === 1 ? "Aniversário" : "Aniversários";

  if (loading) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${theme.gradient} ${theme.animation}`}>
        <div className="text-center text-white">
          <Cake className="w-24 h-24 mx-auto mb-6 animate-bounce" />
          <p className="text-3xl font-bold">Carregando...</p>
        </div>
      </div>
    );
  }

  if (birthdays.length === 0) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${theme.gradient} ${theme.animation}`}>
        <div className="text-center text-white drop-shadow-2xl">
          <div className="text-8xl mb-6 animate-pulse">{theme.emoji}</div>
          <Cake className="w-32 h-32 mx-auto mb-8 opacity-50" />
          <p className="text-4xl font-bold">Nenhum aniversariante este mês</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${theme.gradient} ${theme.animation} p-6 overflow-hidden relative`}>
      {/* Background decorativo animado */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-yellow-300 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-300 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Emojis temáticos flutuantes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute text-4xl opacity-20 animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            {theme.emoji.split('')[i % 2]}
          </div>
        ))}
      </div>

      <div className="relative z-10 text-center mb-4 shrink-0">
        <div className="flex items-center justify-center gap-3 mb-2 drop-shadow-2xl">
          <Cake className="w-10 h-10 text-white animate-bounce" />
          <h1 className="text-4xl font-black text-white drop-shadow-2xl">
            {title} de {monthNames[currentMonth]}
          </h1>
          <Cake className="w-10 h-10 text-white animate-bounce" style={{animationDelay: '0.2s'}} />
        </div>
        <div className="text-3xl animate-pulse">{theme.emoji}</div>
      </div>

      <div className={`relative z-10 grid gap-4 flex-1 min-h-0 w-full max-w-7xl ${
        birthdays.length === 1 ? 'grid-cols-1' : 
        birthdays.length === 2 ? 'grid-cols-2' : 
        birthdays.length === 3 ? 'grid-cols-3' : 
        birthdays.length <= 6 ? 'grid-cols-3' :
        'grid-cols-4'
      }`}>
        {birthdays.map((birthday) => {
          const birthDate = new Date(birthday.birth_date + 'T00:00:00');
          const isToday = birthDate.getDate() === new Date().getDate() && 
                         birthDate.getMonth() === new Date().getMonth();
          
          return (
            <div
              key={birthday.id}
              className={`bg-white/20 backdrop-blur-md rounded-2xl p-4 border-2 border-white/40 shadow-2xl flex flex-col min-h-0 ${
                isToday ? 'ring-4 ring-yellow-400 scale-105' : ''
              }`}
              style={{
                animation: isToday ? 'pulse 1s infinite, wiggle 0.5s ease-in-out infinite' : ''
              }}
            >
              <div className="flex justify-center mb-3">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-white/30 border-4 border-white/60 shadow-lg">
                  {birthday.photo_url ? (
                    <img
                      src={birthday.photo_url}
                      alt={birthday.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Cake className="w-12 h-12 text-white/50" />
                    </div>
                  )}
                </div>
              </div>
              <h2 className="text-xl font-bold text-white mb-1 text-center truncate">
                {birthday.name}
              </h2>
              <p className="text-base text-yellow-300 font-semibold text-center">
                🎂 {birthDate.getDate()} de {monthNames[birthDate.getMonth()]}
              </p>
              {isToday && (
                <div className="mt-2 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-center font-bold text-sm animate-bounce">
                  🎉 HOJE! 🎉
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}