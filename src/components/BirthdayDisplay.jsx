import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Cake } from "lucide-react";
import confetti from "canvas-confetti";

const monthBackgrounds = {
  0: "from-blue-900 via-blue-700 to-cyan-600", // Janeiro
  1: "from-red-900 via-pink-700 to-orange-600", // Fevereiro
  2: "from-green-900 via-emerald-700 to-teal-600", // Março
  3: "from-yellow-900 via-yellow-700 to-amber-600", // Abril
  4: "from-purple-900 via-violet-700 to-fuchsia-600", // Maio
  5: "from-indigo-900 via-blue-700 to-sky-600", // Junho
  6: "from-orange-900 via-red-700 to-pink-600", // Julho
  7: "from-teal-900 via-cyan-700 to-blue-600", // Agosto
  8: "from-pink-900 via-rose-700 to-red-600", // Setembro
  9: "from-amber-900 via-orange-700 to-yellow-600", // Outubro
  10: "from-violet-900 via-purple-700 to-indigo-600", // Novembro
  11: "from-green-900 via-lime-700 to-emerald-600" // Dezembro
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

  if (loading) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${monthBackgrounds[new Date().getMonth()]}`}>
        <div className="text-center text-white">
          <Cake className="w-24 h-24 mx-auto mb-6 animate-pulse" />
          <p className="text-3xl font-bold">Carregando...</p>
        </div>
      </div>
    );
  }

  if (birthdays.length === 0) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${monthBackgrounds[new Date().getMonth()]}`}>
        <div className="text-center text-white">
          <Cake className="w-32 h-32 mx-auto mb-8 opacity-50" />
          <p className="text-4xl font-bold">Nenhum aniversariante este mês</p>
        </div>
      </div>
    );
  }

  const currentMonth = new Date().getMonth();
  const title = birthdays.length === 1 ? "Aniversário" : "Aniversários";

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${monthBackgrounds[currentMonth]} p-12 overflow-hidden relative`}>
      {/* Background decorativo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-yellow-300 rounded-full blur-3xl animate-pulse"></div>
      </div>

      <div className="relative z-10 text-center mb-12">
        <div className="flex items-center justify-center gap-4 mb-4">
          <Cake className="w-20 h-20 text-yellow-300" />
          <h1 className="text-7xl font-black text-white">
            {title} de {monthNames[currentMonth]}
          </h1>
          <Cake className="w-20 h-20 text-yellow-300" />
        </div>
      </div>

      <div className={`relative z-10 grid gap-8 ${
        birthdays.length === 1 ? 'grid-cols-1' : 
        birthdays.length === 2 ? 'grid-cols-2' : 
        birthdays.length === 3 ? 'grid-cols-3' : 
        'grid-cols-4'
      } max-w-7xl`}>
        {birthdays.map((birthday) => {
          const birthDate = new Date(birthday.birth_date + 'T00:00:00');
          const isToday = birthDate.getDate() === new Date().getDate() && 
                         birthDate.getMonth() === new Date().getMonth();
          
          return (
            <div
              key={birthday.id}
              className={`bg-white/20 backdrop-blur-md rounded-3xl p-8 border-4 border-white/40 shadow-2xl ${
                isToday ? 'animate-pulse ring-8 ring-yellow-400' : ''
              }`}
            >
              <div className="aspect-square mb-6 rounded-2xl overflow-hidden bg-white/30">
                {birthday.photo_url ? (
                  <img
                    src={birthday.photo_url}
                    alt={birthday.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Cake className="w-32 h-32 text-white/50" />
                  </div>
                )}
              </div>
              <h2 className="text-4xl font-bold text-white mb-2 text-center">
                {birthday.name}
              </h2>
              <p className="text-3xl text-yellow-300 font-semibold text-center">
                🎂 {birthDate.getDate()} de {monthNames[birthDate.getMonth()]}
              </p>
              {isToday && (
                <div className="mt-4 bg-yellow-400 text-yellow-900 px-4 py-2 rounded-full text-center font-bold text-2xl animate-bounce">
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