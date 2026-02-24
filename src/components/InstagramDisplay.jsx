import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Instagram, Users, TrendingUp } from "lucide-react";
import confetti from "canvas-confetti";

export default function InstagramDisplay() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previousFollowers, setPreviousFollowers] = useState(null);

  const fetchStats = async () => {
    try {
      const response = await base44.functions.invoke('getInstagramStats');
      const data = response.data;
      
      if (data.error) {
        setError(data.error);
        return;
      }

      // Detectar novo seguidor
      if (previousFollowers !== null && data.followers_count > previousFollowers) {
        launchConfetti();
      }

      setPreviousFollowers(data.followers_count);
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const launchConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    
    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: ['#E1306C', '#F77737', '#FCAF45', '#833AB4', '#C13584']
      });
      
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: ['#E1306C', '#F77737', '#FCAF45', '#833AB4', '#C13584']
      });
    }, 100);
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Atualiza a cada 30 segundos
    return () => clearInterval(interval);
  }, [previousFollowers]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900 via-pink-800 to-orange-700">
        <div className="text-center text-white">
          <Instagram className="w-24 h-24 mx-auto mb-6 animate-pulse" />
          <p className="text-3xl font-bold">Carregando Instagram...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900 via-pink-800 to-orange-700">
        <div className="text-center text-white">
          <Instagram className="w-24 h-24 mx-auto mb-6 text-red-300" />
          <p className="text-3xl font-bold text-red-200">Erro ao carregar</p>
          <p className="text-xl mt-2 text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-900 via-pink-800 to-orange-700 p-12 overflow-hidden relative">
      {/* Background decorativo */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-pink-300 rounded-full blur-3xl animate-pulse"></div>
      </div>

      <div className="relative z-10 text-center">
        {/* Ícone do Instagram */}
        <div className="mb-8 flex justify-center">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-8 rounded-full shadow-2xl">
            <Instagram className="w-32 h-32 text-white" />
          </div>
        </div>

        {/* Username */}
        <div className="mb-6">
          <p className="text-4xl font-bold text-white/90 mb-2">@{stats.username}</p>
        </div>

        {/* Contador de Seguidores - BEM GRANDE */}
        <div className="mb-8 bg-white/10 backdrop-blur-md rounded-3xl p-12 border-4 border-white/30 shadow-2xl">
          <div className="flex items-center justify-center gap-6 mb-4">
            <Users className="w-16 h-16 text-white" />
            <p className="text-6xl font-bold text-white/80">SEGUIDORES</p>
          </div>
          <div className="relative">
            <p className="text-[180px] font-black text-white leading-none tracking-tight animate-pulse">
              {formatNumber(stats.followers_count)}
            </p>
            <div className="absolute -top-4 -right-4 bg-green-500 p-4 rounded-full animate-bounce">
              <TrendingUp className="w-12 h-12 text-white" />
            </div>
          </div>
          <p className="text-4xl text-white/70 mt-6 font-semibold">
            {stats.followers_count.toLocaleString('pt-BR')} seguidores
          </p>
        </div>

        {/* Posts Count */}
        <div className="flex justify-center gap-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-12 py-6 border-2 border-white/20">
            <p className="text-5xl font-bold text-white mb-2">{stats.media_count}</p>
            <p className="text-2xl text-white/80">Posts</p>
          </div>
        </div>
      </div>
    </div>
  );
}