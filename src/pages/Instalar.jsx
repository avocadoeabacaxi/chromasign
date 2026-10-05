import React from "react";
import WindowsInstallerCard from "@/components/player/WindowsInstallerCard";
import LinuxInstallerCard from "@/components/player/LinuxInstallerCard";
import AndroidInstallerCard from "@/components/player/AndroidInstallerCard";
import { PUBLISHED_PLAYER_URL } from "@/lib/linuxInstaller";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

export default function Instalar() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-950 py-5 flex justify-center">
        <img
          src="https://media.base44.com/images/public/699cdedf90a336ec924bee9d/70b382769_avocadologo.png"
          alt="AvocaSign"
          className="h-10 w-auto"
        />
      </header>
      <main className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-slate-900">Instalar o Player AvocaSign</h1>
        <p className="text-slate-600 mt-1">
          Escolha o sistema da TV, baixe o instalador e depois cadastre o código que aparecer na tela.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <a href={PUBLISHED_PLAYER_URL} target="_blank" rel="noreferrer">
            <ExternalLink className="w-4 h-4 mr-2" /> Abrir o player agora
          </a>
        </Button>
        <WindowsInstallerCard />
        <LinuxInstallerCard />
        <AndroidInstallerCard />
      </main>
    </div>
  );
}