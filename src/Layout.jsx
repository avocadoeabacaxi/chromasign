import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutDashboard, Monitor, FileVideo, List, Tag, Play, Cake, ShieldCheck, Settings, Link as LinkIcon, ChevronDown, ChevronRight } from "lucide-react";
import { useUserPermission } from "@/hooks/useUserPermission";

export default function Layout({ children, currentPageName }) {
  const { canSeeBirthdays, canSeeSettings } = useUserPermission();
  const [settingsOpen, setSettingsOpen] = useState(
    ["player", "userpermissions", "playerlink"].includes(currentPageName?.toLowerCase())
  );

  const mainMenuItems = [
    { name: "Dashboard", path: "dashboard", icon: LayoutDashboard },
    { name: "Telas", path: "screens", icon: Monitor },
    { name: "Canais", path: "channels", icon: Tag },
    { name: "Conteúdos", path: "contents", icon: FileVideo },
    { name: "Playlists", path: "playlists", icon: List },
    ...(canSeeBirthdays ? [{ name: "Aniversários", path: "birthdays", icon: Cake }] : []),
  ];

  const settingsItems = [
    { name: "Player", path: "player", icon: Play },
    { name: "Permissões", path: "userpermissions", icon: ShieldCheck },
    { name: "Link do Player", path: "playerlink", icon: LinkIcon },
  ];

  // Hide layout for player page
  if (currentPageName?.toLowerCase() === "player") {
    return children;
  }

  const renderMenuItem = (item) => {
    const Icon = item.icon;
    const isActive = currentPageName?.toLowerCase() === item.path.toLowerCase();

    return (
      <li key={item.path}>
        <Link
          to={createPageUrl(item.path)}
          className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all relative ${
            isActive
              ? 'bg-pink-500/10 text-pink-400 font-semibold'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          {isActive && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-pink-500 rounded-r-full" />
          )}
          <Icon className="w-5 h-5" />
          <span className="text-sm">{item.name}</span>
        </Link>
      </li>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-white flex flex-col">
        <div className="px-6 py-5 flex items-center justify-center border-b border-slate-800/60">
          <img
            src="https://media.base44.com/images/public/699cdedf90a336ec924bee9d/70b382769_avocadologo.png"
            alt="AvocaSign"
            className="h-10 w-auto"
          />
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          <ul className="space-y-0.5">
            {mainMenuItems.map(renderMenuItem)}

            {/* Configurações colapsável */}
            {canSeeSettings && <li className="pt-2">
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <Settings className="w-5 h-5" />
                <span className="text-sm flex-1 text-left">Configurações</span>
                {settingsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>

              {settingsOpen && (
                <ul className="mt-1 ml-3 space-y-0.5 border-l border-slate-800 pl-2">
                  {settingsItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPageName?.toLowerCase() === item.path.toLowerCase();

                    return (
                      <li key={item.path}>
                        <Link
                          to={createPageUrl(item.path)}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm ${
                            isActive
                              ? 'bg-pink-500/10 text-pink-400 font-semibold'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>}
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-800/60">
          <div className="text-xs text-slate-500 text-center">
            Avocado / LAB485
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto bg-slate-50">
        {children}
      </main>
    </div>
  );
}