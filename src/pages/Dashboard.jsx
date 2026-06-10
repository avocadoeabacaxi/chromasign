import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, Radio, MonitorOff, FileVideo, Layout, TrendingUp } from "lucide-react";
import { useUserPermission } from "@/hooks/useUserPermission";

export default function Dashboard() {
  const { filterScreens, filterContents } = useUserPermission();
  const { data: rawScreens = [] } = useQuery({
    queryKey: ['screens'],
    queryFn: () => base44.entities.Screen.list('-created_date'),
    refetchInterval: 15000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 0
  });

  const { data: rawContents = [] } = useQuery({
    queryKey: ['contents'],
    queryFn: () => base44.entities.Content.list(),
    refetchInterval: 30000
  });

  const { data: playlists = [] } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => base44.entities.Playlist.list(),
    refetchInterval: 30000
  });

  const screens = filterScreens(rawScreens);
  const contents = filterContents(rawContents);

  // Tick local a cada 10s para recalcular status mesmo sem novo fetch
  const [, setTick] = React.useState(0);
  React.useEffect(() => {
    const t = setInterval(() => setTick((v) => v + 1), 10000);
    return () => clearInterval(t);
  }, []);

  // Mesma lógica da página Telas: online se last_connection < 3min
  const getRealStatus = (screen) => {
    if (!screen.last_connection) return screen.status || 'paired';
    const diffMs = Date.now() - new Date(screen.last_connection).getTime();
    if (diffMs < 3 * 60 * 1000) return 'online';
    return 'offline';
  };

  const onlineScreens = screens.filter(s => getRealStatus(s) === 'online').length;
  const offlineScreens = screens.filter(s => getRealStatus(s) === 'offline').length;
  const pairedScreens = screens.filter(s => getRealStatus(s) === 'paired').length;

  const stats = [
    { title: "Telas Online", value: onlineScreens, icon: Radio, color: "bg-green-500", link: "/screens" },
    { title: "Telas Offline", value: offlineScreens, icon: MonitorOff, color: "bg-red-500", link: "/screens" },
    { title: "Aguardando Pareamento", value: pairedScreens, icon: Monitor, color: "bg-yellow-500", link: "/screens" },
    { title: "Conteúdos", value: contents.length, icon: FileVideo, color: "bg-blue-500", link: "/contents" },
    { title: "Playlists", value: playlists.length, icon: Layout, color: "bg-purple-500", link: "/playlists" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Digital Signage</h1>
          <p className="text-slate-600">Gerencie suas telas e conteúdos</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link key={stat.title} to={createPageUrl(stat.link)}>
                <Card className="hover:shadow-lg transition-all cursor-pointer border-0">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">
                      {stat.title}
                    </CardTitle>
                    <div className={`${stat.color} p-2 rounded-lg bg-opacity-10`}>
                      <Icon className={`w-5 h-5 ${stat.color.replace('bg-', 'text-')}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5" />
                Telas Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[...screens].sort((a, b) => {
                  const order = { online: 0, paired: 1, offline: 2 };
                  return (order[getRealStatus(a)] ?? 3) - (order[getRealStatus(b)] ?? 3);
                }).slice(0, 5).map((screen) => {
                  const status = getRealStatus(screen);
                  return (
                    <div key={screen.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          status === 'online' ? 'bg-green-500' :
                          status === 'offline' ? 'bg-red-500' : 'bg-yellow-500'
                        }`} />
                        <div>
                          <p className="font-medium text-slate-900">{screen.name}</p>
                          <p className="text-sm text-slate-500">{screen.location || 'Sem localização'}</p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 capitalize">{status}</span>
                    </div>
                  );
                })}
                {screens.length === 0 && (
                  <p className="text-center text-slate-500 py-8">Nenhuma tela cadastrada</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileVideo className="w-5 h-5" />
                Conteúdos Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {contents.slice(0, 5).map((content) => (
                  <div key={content.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        content.type === 'video' ? 'bg-blue-100' :
                        content.type === 'html' ? 'bg-purple-100' : 'bg-green-100'
                      }`}>
                        <FileVideo className={`w-5 h-5 ${
                          content.type === 'video' ? 'text-blue-600' :
                          content.type === 'html' ? 'text-purple-600' : 'text-green-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{content.title}</p>
                        <p className="text-sm text-slate-500 capitalize">{content.type}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">{content.duration || 0}s</span>
                  </div>
                ))}
                {contents.length === 0 && (
                  <p className="text-center text-slate-500 py-8">Nenhum conteúdo cadastrado</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}