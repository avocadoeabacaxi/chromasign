import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutDashboard, Monitor, FileVideo, List, Tag, Play, Cake, ShieldCheck, Settings, Link as LinkIcon, ChevronDown, ChevronRight } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  const [settingsOpen, setSettingsOpen] = useState(
    ["player", "userpermissions", "playerlink"].includes(currentPageName?.toLowerCase())
  );

  const mainMenuItems = [
    { name: "Dashboard", path: "dashboard", icon: LayoutDashboard },
    { name: "Telas", path: "screens", icon: Monitor },
    { name: "Canais", path: "channels", icon: Tag },
    { name: "Conteúdos", path: "contents", icon: FileVideo },
    { name: "Playlists", path: "playlists", icon: List },
    { name: "Aniversários", path: "birthdays", icon: Cake },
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

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-800 bg-white">
          <img
            src="https://media.base44.com/images/public/699cdedf90a336ec924bee9d/48c1686ef_avocasign.png"
            alt="AvocaSign"
            className="h-20 w-auto"
          />
          <p className="text-sm text-slate-600 mt-2">Plataforma de Gestão de TV</p>
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {mainMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPageName?.toLowerCase() === item.path.toLowerCase();
              
              return (
                <li key={item.path}>
                  <Link
                    to={createPageUrl(item.path)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </li>
              );
            })}

            {/* Configurações colapsável */}
            <li>
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <Settings className="w-5 h-5" />
                <span className="font-medium flex-1 text-left">Configurações</span>
                {settingsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>

              {settingsOpen && (
                <ul className="mt-1 ml-4 space-y-1 border-l border-slate-700 pl-3">
                  {settingsItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPageName?.toLowerCase() === item.path.toLowerCase();

                    return (
                      <li key={item.path}>
                        <Link
                          to={createPageUrl(item.path)}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm ${
                            isActive
                              ? 'bg-blue-600 text-white'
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
            </li>
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-500 text-center">
            Avocado / LAB485
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}