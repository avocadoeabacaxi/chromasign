import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, Loader2 } from "lucide-react";
import { toast } from "sonner";
import CalendarDisplay from "../components/CalendarDisplay";
import InstagramDisplay from "../components/InstagramDisplay";
import BirthdayDisplay from "../components/BirthdayDisplay";
import RssDisplay from "../components/RssDisplay";

export default function Player() {
  const [pairingCode, setPairingCode] = useState("");
  const [pairing, setPairing] = useState(false);
  const [screen, setScreen] = useState(null);
  const [currentContent, setCurrentContent] = useState(null);
  const [playlistItems, setPlaylistItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const mouseTimeoutRef = React.useRef(null);

  // Check if already paired
  useEffect(() => {
    const savedScreenId = localStorage.getItem('player_screen_id');
    if (savedScreenId) {
      loadScreen(savedScreenId);
    }
  }, []);

  // Mouse movement handler
  useEffect(() => {
    const handleMouseMove = () => {
      setShowStatus(true);
      
      if (mouseTimeoutRef.current) {
        clearTimeout(mouseTimeoutRef.current);
      }
      
      mouseTimeoutRef.current = setTimeout(() => {
        setShowStatus(false);
      }, 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mouseTimeoutRef.current) {
        clearTimeout(mouseTimeoutRef.current);
      }
    };
  }, []);

  // Subscribe to screen updates
  useEffect(() => {
    if (!screen?.id) return;

    const unsubscribe = base44.entities.Screen.subscribe((event) => {
      if (event.id === screen.id && event.type === 'update') {
        setScreen(event.data);
        if (event.data.current_playlist_id) {
          loadPlaylist(event.data.current_playlist_id);
        }
      }
    });

    return unsubscribe;
  }, [screen?.id]);

  // Load playlist and rotate content
  useEffect(() => {
    if (!screen?.current_playlist_id) return;
    loadPlaylist(screen.current_playlist_id);
  }, [screen?.current_playlist_id]);

  // Rotate content based on duration
  useEffect(() => {
    if (playlistItems.length === 0 || !currentContent) return;
    
    const duration = (currentContent.duration_override || currentContent.content?.duration || 10) * 1000;
    
    const timer = setTimeout(() => {
      rotateContent();
    }, duration);

    return () => clearTimeout(timer);
  }, [currentContent, playlistItems]);

  const loadScreen = async (screenId) => {
    try {
      const screens = await base44.entities.Screen.filter({ id: screenId });
      if (screens[0]) {
        setScreen(screens[0]);
        await base44.entities.Screen.update(screenId, { 
          status: 'online',
          last_connection: new Date().toISOString()
        });
        if (screens[0].current_playlist_id) {
          await loadPlaylist(screens[0].current_playlist_id);
        }
      }
    } catch (error) {
      console.error("Error loading screen:", error);
    }
  };

  const loadPlaylist = async (playlistId) => {
    try {
      const items = await base44.entities.PlaylistItem.filter({ playlist_id: playlistId });
      const sortedItems = items.sort((a, b) => a.order - b.order);
      
      const itemsWithContent = await Promise.all(
        sortedItems.map(async (item) => {
          const contents = await base44.entities.Content.filter({ id: item.content_id });
          return { ...item, content: contents[0] };
        })
      );
      
      setPlaylistItems(itemsWithContent);
      if (itemsWithContent.length > 0) {
        setCurrentContent(itemsWithContent[0]);
        setCurrentIndex(0);
      }
    } catch (error) {
      console.error("Error loading playlist:", error);
    }
  };

  const rotateContent = () => {
    if (playlistItems.length === 0) return;
    
    setIsTransitioning(true);
    
    setTimeout(() => {
      const nextIndex = (currentIndex + 1) % playlistItems.length;
      setCurrentIndex(nextIndex);
      setCurrentContent(playlistItems[nextIndex]);
      
      setTimeout(() => {
        setIsTransitioning(false);
      }, 50);
    }, 500);
  };

  const handlePair = async () => {
    if (!pairingCode) {
      toast.error("Digite o código de pareamento");
      return;
    }

    setPairing(true);
    try {
      const screens = await base44.entities.Screen.filter({ pairing_code: pairingCode.toUpperCase() });
      
      if (screens.length === 0) {
        toast.error("Código inválido");
        setPairing(false);
        return;
      }

      const foundScreen = screens[0];
      await base44.entities.Screen.update(foundScreen.id, { 
        status: 'online',
        last_connection: new Date().toISOString()
      });
      
      localStorage.setItem('player_screen_id', foundScreen.id);
      setScreen(foundScreen);
      toast.success("Pareado com sucesso!");
      
      if (foundScreen.current_playlist_id) {
        await loadPlaylist(foundScreen.current_playlist_id);
      }
    } catch (error) {
      toast.error("Erro ao parear");
    } finally {
      setPairing(false);
    }
  };

  const renderContent = () => {
    if (!currentContent?.content) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
          <Monitor className="w-24 h-24 mb-4" />
          <p className="text-xl">Aguardando conteúdo...</p>
        </div>
      );
    }

    const content = currentContent.content;

    switch (content.type) {
      case 'video':
        return (
          <video
            key={content.id}
            src={content.file_url}
            autoPlay
            muted
            loop
            className="w-full h-full object-cover"
          />
        );
      case 'image':
        return (
          <img
            key={content.id}
            src={content.file_url}
            alt={content.title}
            className="w-full h-full object-cover"
          />
        );
      case 'html':
        return content.html_content?.startsWith('http') ? (
          <iframe
            key={content.id}
            src={content.html_content}
            className="w-full h-full border-0"
            title={content.title}
          />
        ) : (
          <div
            key={content.id}
            className="w-full h-full overflow-auto p-8"
            dangerouslySetInnerHTML={{ __html: content.html_content }}
          />
        );
      case 'calendar':
        return <CalendarDisplay key={content.id} />;
      case 'instagram':
        return <InstagramDisplay key={content.id} />;
      case 'birthday':
        return <BirthdayDisplay key={content.id} />;
      case 'rss':
        return <RssDisplay key={content.id} rssUrl={content.rss_url} />;
      default:
        return null;
    }
  };

  if (!screen) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-6 h-6" />
              Player Digital Signage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-3">
                  Digite o código de pareamento fornecido pela plataforma
                </p>
                <Input
                  placeholder="CÓDIGO"
                  value={pairingCode}
                  onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === 'Enter' && handlePair()}
                  className="text-center text-2xl font-mono tracking-wider"
                  maxLength={6}
                />
              </div>
              <Button 
                onClick={handlePair} 
                disabled={pairing}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {pairing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Pareando...
                  </>
                ) : (
                  'Parear Tela'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative">
      <div 
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: isTransitioning ? 0 : 1 }}
      >
        {renderContent()}
      </div>
      
      {/* Status indicator */}
      <div 
        className={`absolute top-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-2 rounded-lg text-white text-sm z-10 transition-opacity duration-300 ${
          showStatus ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span>{screen.name}</span>
        </div>
      </div>
    </div>
  );
}