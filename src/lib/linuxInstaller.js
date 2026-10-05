export const PUBLISHED_PLAYER_URL = "https://chroma-sign-live.base44.app/player";

export function buildLinuxInstaller(playerUrl = PUBLISHED_PLAYER_URL) {
  return `#!/bin/bash
# ==========================================
#  AvocaSign - Instalador do Player (Ubuntu)
# ==========================================
set -e
PLAYER_URL="${playerUrl}"
APP_DIR="$HOME/.avocasign"
TV_USER="$USER"

ok()   { echo "  [OK]    $1"; }
warn() { echo "  [ATENCAO] $1"; }
info() { echo "  [INFO]  $1"; }

echo "=========================================="
echo "  ANALISE DO SISTEMA ANTES DA INSTALACAO"
echo "=========================================="

echo ""
echo "-- Sistema --"
info "Usuario: $TV_USER"
info "Sistema: $(lsb_release -ds 2>/dev/null || grep PRETTY_NAME /etc/os-release | cut -d= -f2)"
info "Sessao grafica: $XDG_SESSION_TYPE ($XDG_CURRENT_DESKTOP)"
if [ "$XDG_SESSION_TYPE" = "wayland" ]; then
  warn "Sessao Wayland: recomendado usar 'Ubuntu on Xorg' na tela de login para melhor compatibilidade."
fi
info "Espaco livre: $(df -h "$HOME" | awk 'NR==2 {print $4}')"
info "Memoria: $(free -h | awk '/Mem:/ {print $2 " total, " $7 " livre"}')"

echo ""
echo "-- Internet --"
if ping -c1 -W3 8.8.8.8 >/dev/null 2>&1; then ok "Conectado a internet"; else warn "Sem internet - a instalacao precisa de conexao"; fi
if curl -s -o /dev/null -w "%{http_code}" --max-time 8 "$PLAYER_URL" | grep -q "200"; then ok "Player acessivel"; else warn "Nao foi possivel acessar o player"; fi

echo ""
echo "-- Navegador --"
if command -v chromium >/dev/null || command -v chromium-browser >/dev/null || [ -x /snap/bin/chromium ]; then ok "Chromium ja instalado"; else info "Chromium sera instalado"; fi
if pgrep -fa "chrom|firefox" >/dev/null; then
  warn "Navegadores abertos agora:"
  pgrep -fa "chrom|firefox" | awk '{print "      - " $2}' | sort -u
fi

echo ""
echo "-- Audio --"
if command -v pactl >/dev/null; then
  info "Saida de som: $(pactl get-default-sink 2>/dev/null || echo desconhecida)"
  info "Volume atual: $(pactl get-sink-volume @DEFAULT_SINK@ 2>/dev/null | grep -o '[0-9]*%' | head -1)"
else
  info "pactl nao encontrado (sera instalado)"
fi

echo ""
echo "-- Programas que iniciam automaticamente --"
AUTOSTART_LIST=$(ls "$HOME/.config/autostart/"*.desktop 2>/dev/null | grep -v avocasign || true)
if [ -n "$AUTOSTART_LIST" ]; then
  for f in $AUTOSTART_LIST; do warn "$(grep -m1 '^Name=' "$f" | cut -d= -f2) ($f)"; done
else
  ok "Nenhum programa do usuario inicia automaticamente"
fi

echo ""
echo "-- Instalacao anterior --"
if [ -f "$HOME/.config/autostart/avocasign.desktop" ]; then warn "AvocaSign ja instalado - sera atualizado"; else ok "Nenhuma instalacao anterior"; fi
if pgrep -f "avocasign/start.sh" >/dev/null; then warn "Player AvocaSign esta rodando agora"; fi

echo ""
echo "-- Energia e bloqueio --"
info "Bloqueio de tela: $(gsettings get org.gnome.desktop.screensaver lock-enabled 2>/dev/null || echo n/d)"
info "Apagar tela apos (seg): $(gsettings get org.gnome.desktop.session idle-delay 2>/dev/null | awk '{print $2}')"
if [ -f /etc/gdm3/custom.conf ]; then
  if grep -q "^AutomaticLoginEnable=True" /etc/gdm3/custom.conf; then ok "Login automatico ja ativo"; else info "Login automatico sera ativado"; fi
else
  warn "GDM nao encontrado - login automatico precisara ser ativado manualmente"
fi

echo ""
echo "=========================================="
read -p "Deseja continuar com a instalacao? (s/n) " RESP
if [ "$RESP" != "s" ] && [ "$RESP" != "S" ]; then echo "Instalacao cancelada."; exit 0; fi

if [ -n "$AUTOSTART_LIST" ]; then
  read -p "Desativar os programas que iniciam automaticamente listados acima? (s/n) " RESP2
  if [ "$RESP2" = "s" ] || [ "$RESP2" = "S" ]; then
    mkdir -p "$HOME/.config/autostart-desativados"
    for f in $AUTOSTART_LIST; do mv "$f" "$HOME/.config/autostart-desativados/"; done
    ok "Movidos para ~/.config/autostart-desativados (pode restaurar depois)"
  fi
fi

pkill -f "avocasign/start.sh" 2>/dev/null || true

echo ">> Instalando dependencias..."
echo ">> Aguardando atualizacoes automaticas do Ubuntu terminarem..."
while sudo fuser /var/lib/dpkg/lock-frontend /var/lib/apt/lists/lock /var/lib/dpkg/lock >/dev/null 2>&1; do
  echo "   Sistema ainda atualizando, aguardando 5s..."
  sleep 5
done
sudo apt -o DPkg::Lock::Timeout=300 update
sudo apt -o DPkg::Lock::Timeout=300 install -y unclutter pulseaudio-utils x11-xserver-utils || true
if ! command -v chromium >/dev/null && ! command -v chromium-browser >/dev/null && [ ! -x /snap/bin/chromium ]; then
  sudo snap install chromium
fi

echo ">> Criando script de inicializacao..."
mkdir -p "$APP_DIR"
cat > "$APP_DIR/start.sh" <<EOF
#!/bin/bash
sleep 5
# Nao deixar a tela apagar
xset s off 2>/dev/null; xset -dpms 2>/dev/null; xset s noblank 2>/dev/null
# Esconder o mouse
unclutter -idle 1 -root >/dev/null 2>&1 &
# Volume no maximo
pactl set-sink-mute @DEFAULT_SINK@ 0 2>/dev/null
pactl set-sink-volume @DEFAULT_SINK@ 100% 2>/dev/null
BROWSER=\\$(command -v chromium || command -v chromium-browser || echo /snap/bin/chromium)
# Reabre o player automaticamente se fechar
while true; do
  \\$BROWSER --kiosk --noerrdialogs --disable-infobars --no-first-run \\\\
    --autoplay-policy=no-user-gesture-required \\\\
    --disable-session-crashed-bubble --disable-translate --disable-features=Translate --lang=pt-BR \\\\
    --check-for-update-interval=31536000 --password-store=basic \\\\
    "$PLAYER_URL"
  sleep 5
done
EOF
chmod +x "$APP_DIR/start.sh"

echo ">> Configurando para abrir ao ligar..."
mkdir -p "$HOME/.config/autostart"
cat > "$HOME/.config/autostart/avocasign.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=AvocaSign Player
Exec=$APP_DIR/start.sh
X-GNOME-Autostart-enabled=true
EOF

echo ">> Desativando bloqueio de tela e suspensao..."
gsettings set org.gnome.desktop.screensaver lock-enabled false 2>/dev/null || true
gsettings set org.gnome.desktop.session idle-delay 0 2>/dev/null || true
gsettings set org.gnome.settings-daemon.plugins.power sleep-inactive-ac-type 'nothing' 2>/dev/null || true
sudo systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1 || true

echo ">> Ativando login automatico..."
if [ -f /etc/gdm3/custom.conf ]; then
  sudo sed -i '/AutomaticLogin/d' /etc/gdm3/custom.conf
  sudo sed -i "/\\[daemon\\]/a AutomaticLoginEnable=True\\nAutomaticLogin=$TV_USER" /etc/gdm3/custom.conf
fi
if [ -d /etc/lightdm ]; then
  sudo mkdir -p /etc/lightdm/lightdm.conf.d
  printf "[Seat:*]\\nautologin-user=$TV_USER\\nautologin-user-timeout=0\\n" | sudo tee /etc/lightdm/lightdm.conf.d/50-avocasign.conf >/dev/null
fi

echo ">> Desativando avisos de 'problema detectado no aplicativo'..."
sudo systemctl disable --now apport.service whoopsie.service >/dev/null 2>&1 || true
[ -f /etc/default/apport ] && sudo sed -i 's/enabled=1/enabled=0/' /etc/default/apport
sudo rm -f /var/crash/* 2>/dev/null || true
gsettings set com.ubuntu.update-notifier show-apport-crashes false 2>/dev/null || true

echo ">> Removendo pedido de senha do chaveiro..."
rm -f "$HOME/.local/share/keyrings/login.keyring" "$HOME/.local/share/keyrings/Default_keyring.keyring" 2>/dev/null || true

echo ""
echo "=========================================="
echo " Instalacao concluida!"
echo " Reinicie o computador: sudo reboot"
echo " Na TV aparecera o codigo de pareamento."
echo " Cadastre esse codigo em Telas no AvocaSign."
echo "=========================================="
`;
}