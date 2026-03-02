import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Rss } from "lucide-react";

export default function RssDisplay({ rssUrl }) {
  const [news, setNews] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const fetchNews = async () => {
    try {
      const response = await base44.functions.invoke('fetchRss', { url: rssUrl });
      if (response.data?.items?.length > 0) {
        setNews(response.data.items);
        setError(null);
      } else {
        setError('Nenhuma notícia encontrada');
      }
    } catch (e) {
      setError('Erro ao carregar notícias');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!rssUrl) return;
    fetchNews();
    const refresh = setInterval(fetchNews, 5 * 60 * 1000); // Atualiza a cada 5 min
    return () => clearInterval(refresh);
  }, [rssUrl]);

  useEffect(() => {
    if (news.length === 0) return;

    intervalRef.current = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % news.length);
        setIsAnimating(false);
      }, 600);
    }, 8000); // Troca a cada 8 segundos

    return () => clearInterval(intervalRef.current);
  }, [news.length]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <div className="text-center text-white">
          <Rss className="w-16 h-16 mx-auto mb-4 animate-pulse text-orange-400" />
          <p className="text-2xl font-bold">Carregando notícias...</p>
        </div>
      </div>
    );
  }

  if (error || news.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-900">
        <div className="text-center text-white">
          <Rss className="w-16 h-16 mx-auto mb-4 text-slate-500" />
          <p className="text-xl text-slate-400">{error || 'Sem notícias disponíveis'}</p>
        </div>
      </div>
    );
  }

  const item = news[currentIndex];
  const nextItem = news[(currentIndex + 1) % news.length];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('pt-BR', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    } catch { return ''; }
  };

  return (
    <div className="w-full h-full bg-slate-950 overflow-hidden relative flex flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-600 to-red-600 shrink-0">
        <Rss className="w-6 h-6 text-white" />
        <span className="text-white font-bold text-xl tracking-widest uppercase">AvocaNews</span>
        <div className="ml-auto flex gap-2 items-center">
          {news.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                i === currentIndex ? 'bg-white w-6' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main news */}
      <div
        className={`flex-1 flex flex-col relative transition-all duration-600 ${
          isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
        }`}
        style={{ transition: 'opacity 0.6s ease, transform 0.6s ease' }}
      >
        {/* Background image */}
        {item.image ? (
          <div className="absolute inset-0">
            <img
              src={item.image}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-900/40" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800" />
        )}

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-end h-full p-10">
          {item.pubDate && (
            <div className="mb-4">
              <span className="text-orange-400 text-base font-semibold uppercase tracking-widest">
                {formatDate(item.pubDate)}
              </span>
            </div>
          )}

          <h2 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-5 drop-shadow-2xl">
            {item.title}
          </h2>

          {item.description && (
            <p className="text-slate-200 text-xl leading-relaxed max-w-4xl drop-shadow-lg">
              {item.description}
            </p>
          )}

          {/* Next up */}
          <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-4">
            <span className="text-slate-400 text-sm uppercase tracking-wider">A seguir:</span>
            <span className="text-slate-300 text-sm line-clamp-1 flex-1">{nextItem.title}</span>
          </div>
        </div>
      </div>
    </div>
  );
}