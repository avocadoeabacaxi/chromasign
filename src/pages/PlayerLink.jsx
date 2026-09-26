import React from "react";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import LinuxInstallerCard from "@/components/player/LinuxInstallerCard";
import WindowsInstallerCard from "@/components/player/WindowsInstallerCard";
import AndroidInstallerCard from "@/components/player/AndroidInstallerCard";

export default function PlayerLink() {
  const playerUrl = window.location.origin + "/player";

  const copyPlayerUrl = () => {
    navigator.clipboard.writeText(playerUrl);
    toast.success("Link do Player copiado!");
  };

  const openPlayerInNewTab = () => {
    window.open(playerUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Link do Player</h1>
          <p className="text-slate-600 mt-1">Instale o player em qualquer dispositivo usando este link</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <LinkIcon className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-slate-900">URL do Player</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            Abra este link em qualquer PC ou dispositivo para instalar o player e parear com uma tela cadastrada.
          </p>
          <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4">
            <code className="flex-1 text-sm text-slate-700 break-all">{playerUrl}</code>
          </div>
          <div className="flex gap-3">
            <Button onClick={copyPlayerUrl} variant="outline">
              <Copy className="w-4 h-4 mr-2" />
              Copiar Link
            </Button>
            <Button onClick={openPlayerInNewTab} className="bg-blue-600 hover:bg-blue-700">
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir Player
            </Button>
          </div>
        </div>

        <WindowsInstallerCard />
        <LinuxInstallerCard />
        <AndroidInstallerCard />
      </div>
    </div>
  );
}