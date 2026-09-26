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

echo ">> Instalando dependencias..."
sudo apt update
sudo apt install -y unclutter pulseaudio-utils x11-xserver-utils || true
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
    --disable-session-crashed-bubble --disable-translate \\\\
    --check-for-update-interval=31536000 \\\\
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

echo ""
echo "=========================================="
echo " Instalacao concluida!"
echo " Reinicie o computador: sudo reboot"
echo " Na TV aparecera o codigo de pareamento."
echo " Cadastre esse codigo em Telas no AvocaSign."
echo "=========================================="
`;
}