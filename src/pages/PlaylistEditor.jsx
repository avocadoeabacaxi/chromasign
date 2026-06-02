import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { GripVertical, Plus, Trash2, Save, Play, X, Eye, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function PlaylistEditor() {
  const urlParams = new URLSearchParams(window.location.search);
  const playlistId = urlParams.get('id');
  
  const [showDialog, setShowDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [editingDuration, setEditingDuration] = useState(null);
  const [newDuration, setNewDuration] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: playlist } = useQuery({
    queryKey: ['playlist', playlistId],
    queryFn: async () => {
      const playlists = await base44.entities.Playlist.filter({ id: playlistId });
      return playlists[0];
    },
    enabled: !!playlistId
  });

  const { data: playlistItems = [] } = useQuery({
    queryKey: ['playlistItems', playlistId],
    queryFn: () => base44.entities.PlaylistItem.filter({ playlist_id: playlistId }),
    enabled: !!playlistId
  });

  const { data: contents = [] } = useQuery({
    queryKey: ['contents'],
    queryFn: () => base44.entities.Content.list()
  });

  const items = useMemo(() => {
    if (playlistItems.length === 0) return [];
    const contentMap = new Map(contents.map(c => [c.id, c]));
    return [...playlistItems]
      .sort((a, b) => a.order - b.order)
      .map(item => ({ ...item, content: contentMap.get(item.content_id) }));
  }, [playlistItems, contents]);

  const addItemMutation = useMutation({
    mutationFn: (data) => base44.entities.PlaylistItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlistItems', playlistId]);
      setShowDialog(false);
      toast.success("Item adicionado!");
    }
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id) => base44.entities.PlaylistItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlistItems', playlistId]);
      toast.success("Item removido!");
    }
  });

  const updateOrderMutation = useMutation({
    mutationFn: async (newItems) => {
      await Promise.all(
        newItems.map((item, index) => 
          base44.entities.PlaylistItem.update(item.id, { order: index })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['playlistItems', playlistId]);
      toast.success("Ordem atualizada!");
    }
  });

  const updateDurationMutation = useMutation({
    mutationFn: ({ itemId, duration }) => 
      base44.entities.PlaylistItem.update(itemId, { duration_override: duration }),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlistItems', playlistId]);
      setEditingDuration(null);
      setNewDuration("");
      toast.success("Duração atualizada!");
    }
  });

  const exportToPlayerMutation = useMutation({
    mutationFn: async () => {
      if (!playlist?.screen_id) {
        throw new Error("Esta playlist não está associada a uma tela");
      }
      await base44.entities.Screen.update(playlist.screen_id, {
        current_playlist_id: playlistId,
        reload_at: new Date().toISOString()
      });
    },
    onSuccess: () => {
      setShowSuccessModal(true);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao exportar playlist");
    }
  });

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const newItems = Array.from(items);
    const [removed] = newItems.splice(result.source.index, 1);
    newItems.splice(result.destination.index, 0, removed);

    updateOrderMutation.mutate(newItems);
  };

  const handleAddContent = (contentId) => {
    if (!playlistId) {
      toast.error("Erro: ID da playlist não encontrado");
      return;
    }
    addItemMutation.mutate({
      playlist_id: playlistId,
      content_id: contentId,
      order: items.length
    });
  };

  const availableContents = contents.filter(
    c => !items.some(item => item.content_id === c.id)
  );

  const handleEditDuration = (item) => {
    setEditingDuration(item.id);
    setNewDuration((item.duration_override || item.content?.duration || 0).toString());
  };

  const handleSaveDuration = (itemId) => {
    const duration = parseInt(newDuration);
    if (isNaN(duration) || duration <= 0) {
      toast.error("Digite uma duração válida em segundos");
      return;
    }
    updateDurationMutation.mutate({ itemId, duration });
  };

  if (!playlistId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-slate-600">Playlist não encontrada</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex">
      <div className="flex-1 p-6 overflow-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link to={createPageUrl('playlists')}>
              <Button variant="ghost" size="sm" className="mb-2">
                <X className="w-4 h-4 mr-2" />
                Fechar
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">{playlist?.name}</h1>
            <p className="text-slate-600 mt-1">Organize os conteúdos da playlist</p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => setShowPreview(!showPreview)} 
              variant="outline"
            >
              <Eye className="w-5 h-5 mr-2" />
              {showPreview ? 'Ocultar' : 'Mostrar'} Preview
            </Button>
            <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-5 h-5 mr-2" />
              Adicionar Conteúdo
            </Button>
            <Button 
              onClick={() => exportToPlayerMutation.mutate()} 
              className="bg-green-600 hover:bg-green-700"
              disabled={items.length === 0 || exportToPlayerMutation.isPending}
            >
              <Play className="w-5 h-5 mr-2" />
              Salvar e Exportar
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Itens da Playlist</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <p>Nenhum conteúdo adicionado</p>
                <Button 
                  variant="outline" 
                  onClick={() => setShowDialog(true)}
                  className="mt-4"
                >
                  Adicionar Primeiro Conteúdo
                </Button>
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="playlist">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                      {items.map((item, index) => (
                        <Draggable key={item.id} draggableId={item.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="flex items-center gap-3 p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
                            >
                              <div {...provided.dragHandleProps} className="text-slate-400 hover:text-slate-600">
                                <GripVertical className="w-5 h-5" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-slate-900">{item.content?.title}</p>
                                <p className="text-sm text-slate-500 capitalize">
                                  {item.content?.type}
                                </p>
                              </div>
                              {editingDuration === item.id ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    value={newDuration}
                                    onChange={(e) => setNewDuration(e.target.value)}
                                    className="w-20 px-2 py-1 border rounded text-sm"
                                    placeholder="seg"
                                    autoFocus
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleSaveDuration(item.id)}
                                  >
                                    Salvar
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setEditingDuration(null)}
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditDuration(item)}
                                  className="gap-2"
                                >
                                  <Clock className="w-4 h-4" />
                                  {item.duration_override || item.content?.duration || 0}s
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteItemMutation.mutate(item.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md">
          <div className="flex flex-col items-center text-center py-6">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Material enviado!</h2>
            <p className="text-slate-600 mb-6">
              O conteúdo foi enviado para a tela e ela será reiniciada automaticamente.
            </p>
            <Button
              onClick={() => setShowSuccessModal(false)}
              className="bg-green-600 hover:bg-green-700 w-full"
            >
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Adicionar Conteúdo</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
            {availableContents.map((content) => (
              <Card 
                key={content.id} 
                className="cursor-pointer hover:shadow-lg transition-all"
                onClick={() => handleAddContent(content.id)}
              >
                <CardContent className="pt-6">
                  <p className="font-medium text-slate-900 mb-1">{content.title}</p>
                  <p className="text-sm text-slate-500 capitalize">
                    {content.type} • {content.duration || 0}s
                  </p>
                </CardContent>
              </Card>
            ))}
            {availableContents.length === 0 && (
              <p className="col-span-2 text-center text-slate-500 py-8">
                Todos os conteúdos já foram adicionados
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {showPreview && (
        <div className="w-80 bg-slate-900 text-white p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold">Preview do Player</h2>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setShowPreview(false)}
              className="text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex-1 flex flex-col gap-4">
            {items.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm text-center">
                Nenhum conteúdo na playlist
              </div>
            ) : (
              <>
                <div className="bg-slate-800 rounded-lg p-4 aspect-video flex items-center justify-center">
                  <Play className="w-16 h-16 text-slate-600" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-300">Conteúdos ({items.length})</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {items.map((item, index) => (
                      <div 
                        key={item.id}
                        className="bg-slate-800 rounded-lg p-3 text-sm"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-slate-500 font-mono">{index + 1}.</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{item.content?.title}</p>
                            <p className="text-xs text-slate-400 capitalize">
                              {item.content?.type} • {item.duration_override || item.content?.duration || 0}s
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}