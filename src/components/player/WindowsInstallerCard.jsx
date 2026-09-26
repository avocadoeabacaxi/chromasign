import React from "react";
import { Button } from "@/components/ui/button";
import { Download, MonitorSmartphone } from "lucide-react";
import { buildWindowsInstaller } from "@/lib/windowsInstaller";

export default function WindowsInstallerCard() {
  const download = () => {
    const blob = new Blob([buildWindowsInstaller()], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "instalar-avocasign.bat";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 mt-6">
      <div className="flex items-center gap-2 mb-3">
        <MonitorSmartphone className="w-5 h-5 text-sky-600" />
        <h3 className="font-semibold text-slate-900">Instalador para Windows</h3>
      </div>
      <p className="text-sm text-slate-600 mb-4">
        Analisa o sistema, instala o player em tela cheia com som, abre sozinho ao ligar o computador e
        desativa a suspensão. Não precisa de login.
      </p>
      <ol className="text-sm text-slate-700 space-y-1 mb-4 list-decimal list-inside">
        <li>Baixe o arquivo no computador da TV.</li>
        <li>Abra a pasta Downloads e dê dois cliques em <b>instalar-avocasign.bat</b>.</li>
        <li>Se o Windows avisar "O Windows protegeu o computador", clique em <b>Mais informações → Executar assim mesmo</b>.</li>
        <li>O player abre mostrando um código — cadastre-o em <b>Telas</b>.</li>
      </ol>
      <Button onClick={download} className="bg-sky-600 hover:bg-sky-700">
        <Download className="w-4 h-4 mr-2" />
        Baixar instalador (.bat)
      </Button>
    </div>
  );
}