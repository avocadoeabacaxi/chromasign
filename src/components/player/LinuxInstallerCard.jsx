import React from "react";
import { Button } from "@/components/ui/button";
import { Download, Terminal, Copy } from "lucide-react";
import { toast } from "sonner";
import { buildLinuxInstaller } from "@/lib/linuxInstaller";
import LinuxPauseCommands from "@/components/player/LinuxPauseCommands";

const RUN_CMD = 'bash "$(ls -t ~/Downloads/instalar-avocasign*.sh | head -1)"';
const KEYRING_CMD = "rm -f ~/.local/share/keyrings/*; sudo chmod -x /usr/bin/gnome-keyring-daemon; sudo reboot";

export default function LinuxInstallerCard() {
  const copyKeyringCmd = () => {
    navigator.clipboard.writeText(KEYRING_CMD);
    toast.success("Comando copiado!");
  };

  const copyCmd = () => {
    navigator.clipboard.writeText(RUN_CMD);
    toast.success("Comando copiado!");
  };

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
        <li>Baixe o arquivo no computador da TV (ele vai para a pasta Downloads).</li>
        <li>Abra o Terminal (Ctrl + Alt + T), cole o comando abaixo e aperte Enter:</li>
      </ol>
      <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-lg mb-4">
        <code className="flex-1 text-green-400 text-sm break-all">{RUN_CMD}</code>
        <Button size="sm" variant="secondary" onClick={copyCmd}>
          <Copy className="w-4 h-4" />
        </Button>
      </div>
      <div className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 space-y-1">
        <p><b>Apareceu "arquivo não encontrado"?</b></p>
        <p>
          O Terminal abre na sua pasta pessoal, mas o arquivo baixado fica em <b>Downloads</b>. O comando acima
          já procura direto lá e pega o instalador mais recente, mesmo que o navegador tenha renomeado para
          algo como "instalar-avocasign (1).sh".
        </p>
        <p>
          Outra opção: abra a pasta Downloads, clique com o botão direito em um espaço vazio →
          <b> Abrir no Terminal</b> e digite <code>bash instalar-avocasign.sh</code>.
        </p>
      </div>
      <p className="text-sm text-slate-600 mb-4">
        Depois reinicie. O código de pareamento aparece na TV — cadastre-o em <b>Telas</b>. A partir daí,
        tudo (conteúdos, playlists, recarregar) é gerenciado por aqui.
      </p>
      <Button onClick={download} className="bg-orange-600 hover:bg-orange-700">
        <Download className="w-4 h-4 mr-2" />
        Baixar instalador (.sh)
      </Button>
      <div className="mt-6 pt-4 border-t border-slate-200">
        <p className="text-sm font-semibold text-slate-900 mb-1">Aparece "Desbloquear chaveiro de sessão"?</p>
        <p className="text-sm text-slate-600 mb-3">
          Cole este comando no Terminal da TV. Ele pede a senha uma última vez, apaga as senhas salvas
          no Ubuntu (como a do Wi-Fi) e reinicia sozinho.
        </p>
        <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-lg">
          <code className="flex-1 text-green-400 text-sm break-all">{KEYRING_CMD}</code>
          <Button size="sm" variant="secondary" onClick={copyKeyringCmd}>
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <LinuxPauseCommands />
    </div>
  );
}