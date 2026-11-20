import React from "react";
import { Button } from "@/components/ui/button";
import { Copy, Pause, Play } from "lucide-react";
import { toast } from "sonner";

const COMMANDS = [
  {
    label: "Pausar o player",
    icon: Pause,
    cmd: "mv ~/.config/autostart/avocasign.desktop ~/.avocasign/ 2>/dev/null; pkill -f avocasign/start.sh; pkill -f chromium",
  },
  {
    label: "Dar play (voltar a funcionar)",
    icon: Play,
    cmd: "mv ~/.avocasign/avocasign.desktop ~/.config/autostart/ 2>/dev/null; nohup ~/.avocasign/start.sh >/dev/null 2>&1 &",
  },
];

export default function LinuxPauseCommands() {
  const copy = (cmd) => {
    navigator.clipboard.writeText(cmd);
    toast.success("Comando copiado!");
  };

  return (
    <div className="mt-6 pt-4 border-t border-slate-200">
      <p className="text-sm font-semibold text-slate-900 mb-1">Manutenção: pausar e dar play</p>
      <p className="text-sm text-slate-600 mb-3">
        Para o player parar de abrir sozinho, abra o Terminal da TV (Ctrl + Alt + T) e cole o comando de pausar.
        Ele fica pausado mesmo se reiniciar, até você colar o comando de play.
      </p>
      {COMMANDS.map(({ label, icon: Icon, cmd }) => (
        <div key={label} className="mb-3">
          <p className="flex items-center gap-2 text-sm text-slate-700 mb-1">
            <Icon className="w-4 h-4" /> {label}
          </p>
          <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-lg">
            <code className="flex-1 text-green-400 text-sm break-all">{cmd}</code>
            <Button size="sm" variant="secondary" onClick={() => copy(cmd)}>
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}