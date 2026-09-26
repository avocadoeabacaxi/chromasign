import React from "react";
import { Button } from "@/components/ui/button";
import { Download, Terminal } from "lucide-react";
import { buildLinuxInstaller } from "@/lib/linuxInstaller";

export default function LinuxInstallerCard() {
  const download = () => {
    const blob = new Blob([buildLinuxInstaller()], { type: "text/x-sh" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instalar-avocasign.sh";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mt-6">
      <div className="flex items-center gap-2 mb-3">
        <Terminal className="w-5 h-5 text-orange-600" />
        <h3 className="font-semibold text-slate-900">Instalador para Linux Ubuntu</h3>
      </div>
      <p className="text-sm text-slate-600 mb-4">
        Deixa o computador da TV ligando direto no player: tela cheia, som liberado no volume máximo,
        sem bloqueio de tela, reabre sozinho se fechar e entra automaticamente ao ligar. Antes de instalar,
        ele analisa o sistema (internet, áudio, navegadores abertos, programas que iniciam sozinhos,
        energia e login) e pede sua confirmação.
      </p>
      <ol className="text-sm text-slate-700 space-y-1 mb-4 list-decimal list-inside">
        <li>Baixe o arquivo e copie para o computador da TV (pendrive).</li>
        <li>Abra o Terminal na pasta do arquivo e rode:</li>
      </ol>
      <code className="block bg-slate-900 text-green-400 text-sm p-3 rounded-lg mb-4">
        bash instalar-avocasign.sh
      </code>
      <p className="text-sm text-slate-600 mb-4">
        Depois reinicie. O código de pareamento aparece na TV — cadastre-o em <b>Telas</b>. A partir daí,
        tudo (conteúdos, playlists, recarregar) é gerenciado por aqui.
      </p>
      <Button onClick={download} className="bg-orange-600 hover:bg-orange-700">
        <Download className="w-4 h-4 mr-2" />
        Baixar instalador (.sh)
      </Button>
    </div>
  );
}