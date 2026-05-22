import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { LayoutDashboard, Monitor, FileVideo, List, Tag, Play, Cake, ShieldCheck } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  const menuItems = [
    { name: "Dashboard", path: "dashboard", icon: LayoutDashboard },
    { name: "Telas", path: "screens", icon: Monitor },
    { name: "Canais", path: "channels", icon: Tag },
    { name: "Conteúdos", path: "contents", icon: FileVideo },
    { name: "Playlists", path: "playlists", icon: List },
    { name: "Aniversários", path: "birthdays", icon: Cake },
    { name: "Player", path: "player", icon: Play },
    { name: "Permissões", path: "userpermissions", icon: ShieldCheck }
  ];

  // Hide layout for player page
  if (currentPageName?.toLowerCase() === "player") {
    return children;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold">Digital Signage</h1>
          <p className="text-sm text-slate-400 mt-1">Plataforma de Gestão</p>
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPageName.toLowerCase() === item.path.toLowerCase();
              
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
          </ul>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-500 text-center">
            v1.0.0 • Base44 Platform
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