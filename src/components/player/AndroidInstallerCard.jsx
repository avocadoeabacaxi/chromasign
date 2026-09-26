import React from "react";
import { Button } from "@/components/ui/button";
import { Copy, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { PUBLISHED_PLAYER_URL } from "@/lib/linuxInstaller";

export default function AndroidInstallerCard() {
  const copy = () => {
    navigator.clipboard.writeText(PUBLISHED_PLAYER_URL);
    toast.success("Link copiado!");
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mt-6">
      <div className="flex items-center gap-2 mb-3">
        <Smartphone className="w-5 h-5 text-green-600" />
        <h3 className="font-semibold text-slate-900">Android / Android TV / TV Box</h3>
      </div>
      <p className="text-sm text-slate-600 mb-4">
        No Android, use o app gratuito <b>Fully Kiosk Browser</b>, que deixa o player em tela cheia, com som
        e abrindo sozinho ao ligar. Não precisa de login.
      </p>
      <ol className="text-sm text-slate-700 space-y-1 mb-4 list-decimal list-inside">
        <li>Instale o <b>Fully Kiosk Browser</b> pela Play Store.</li>
        <li>Abra o app e, em <b>Start URL</b>, coloque o link abaixo.</li>
        <li>Em Configurações → <b>Device Management</b>, ative "Launch on Boot" e "Keep Screen On".</li>
        <li>Em <b>Web Content Settings</b>, ative "Autoplay Videos".</li>
        <li>O player abre mostrando um código — cadastre-o em <b>Telas</b>.</li>
      </ol>
      <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
        <code className="flex-1 text-sm text-slate-700 break-all">{PUBLISHED_PLAYER_URL}</code>
        <Button size="sm" variant="outline" onClick={copy}>
          <Copy className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}