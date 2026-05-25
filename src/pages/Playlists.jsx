import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Clock, Monitor, List, Edit, FileVideo, Trash2, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useUserPermission } from "@/hooks/useUserPermission";

export default function Playlists() {
  const { isRestricted, allowedScreenIds, userEmail, isAdmin } = useUserPermission();
  const [showDialog, setShowDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [newPlaylist, setNewPlaylist] = useState({
    name: "",
    screen_id: "",
    schedule_type: "allday",
    start_hour: 0,
    end_hour: 23
  });
  const queryClient = useQueryClient();

  const { data: allPlaylists = [] } = useQuery({
    queryKey: ['playlists'],
    queryFn: () => base44.entities.Playlist.list('-created_date')
  });

  const { data: allScreens = [] } = useQuery({
    queryKey: ['screens'],
    queryFn: () => base44.entities.Screen.list()
  });

  // Filter screens: admin sees all, restricted users see only allowed
  const screens = React.useMemo(() => {
    if (!isRestricted) return allScreens;
    if (allowedScreenIds.length === 0) return allScreens;
    return allScreens.filter(s => allowedScreenIds.includes(s.id));
  }, [allScreens, isRestricted, allowedScreenIds]);

  // Filter playlists: must be on an allowed screen OR created by current user
  const playlists = React.useMemo(() => {
    if (!isRestricted) return allPlaylists;
    const allowedSet = new Set(allowedScreenIds);
    return allPlaylists.filter(p =>
      allowedSet.has(p.screen_id) || p.created_by === userEmail
    );
  }, [allPlaylists, isRestricted, allowedScreenIds, userEmail]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Playlist.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlists']);
      setShowDialog(false);
      setNewPlaylist({ name: "", screen_id: "", schedule_type: "allday", start_hour: 0, end_hour: 23 });
      toast.success("Playlist criada com sucesso!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Playlist.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlists']);
      toast.success("Playlist apagada com sucesso!");
    }
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, name }) => base44.entities.Playlist.update(id, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlists']);
      setEditingId(null);
      toast.success("Playlist renomeada!");
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Playlist.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['playlists']);
      setShowEditDialog(false);
      setEditingPlaylist(null);
      toast.success("Playlist atualizada!");
    }
  });

  const saveRename = (playlist) => {
    if (!editingName.trim()) return;
    renameMutation.mutate({ id: playlist.id, name: editingName.trim() });
  };

  const openEditDialog = (playlist) => {
    setEditingPlaylist({ ...playlist });
    setShowEditDialog(true);
  };

  const handleUpdate = () => {
    if (!editingPlaylist.name || !editingPlaylist.screen_id) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    updateMutation.mutate({ id: editingPlaylist.id, data: editingPlaylist });
  };

  const handleCreate = () => {
    if (!newPlaylist.name || !newPlaylist.screen_id) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    createMutation.mutate(newPlaylist);
  };

  const getScreenName = (screenId) => {
    const screen = screens.find(s => s.id === screenId);
    return screen?.name || "Tela não encontrada";
  };

  const { data: playlistItems = [] } = useQuery({
    queryKey: ['playlistItems'],
    queryFn: () => base44.entities.PlaylistItem.list()
  });

  const getPlaylistItemCount = (playlistId) => {
    return playlistItems.filter(item => item.playlist_id === playlistId).length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Playlists</h1>
            <p className="text-slate-600 mt-1">Crie e agende playlists para suas telas</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-5 h-5 mr-2" />
            Nova Playlist
          </Button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {playlists.length === 0 ? (
            <div className="text-center py-16">
              <List className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhuma playlist criada</h3>
              <p className="text-slate-600 mb-6">Crie sua primeira playlist</p>
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Nova Playlist
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nome</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tela</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Horário</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Conteúdos</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {playlists.map((playlist) => (
                  <tr key={playlist.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                     <div className="flex items-center gap-2">
                        <div className="bg-blue-100 p-1.5 rounded flex-shrink-0">
                          <List className="w-4 h-4 text-blue-600" />
                        </div>
                        {editingId === playlist.id ? (
                          <div className="flex items-center gap-1">
                            <Input
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') saveRename(playlist); if (e.key === 'Escape') setEditingId(null); }}
                              className="h-7 w-40 text-sm"
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600" onClick={() => saveRename(playlist)}><Check className="w-3.5 h-3.5" /></Button>
                            <Button size="icon" variant="ghost" className="h-6 w-6 text-slate-400" onClick={() => setEditingId(null)}><X className="w-3.5 h-3.5" /></Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 group">
                            <span className="font-medium text-slate-900">{playlist.name}</span>
                            <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100 text-slate-400"
                              onClick={() => { setEditingId(playlist.id); setEditingName(playlist.name); }}>
                              <Pencil className="w-3 h-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Monitor className="w-3.5 h-3.5" />
                        {getScreenName(playlist.screen_id)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <Clock className="w-3.5 h-3.5" />
                        {playlist.schedule_type === 'allday' ? 'O dia todo' : `${playlist.start_hour}h - ${playlist.end_hour}h`}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-slate-600">
                        <FileVideo className="w-3.5 h-3.5" />
                        {getPlaylistItemCount(playlist.id)}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${playlist.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {playlist.active ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(playlist)}>
                          <Edit className="w-3.5 h-3.5 mr-1" />
                          Editar
                        </Button>
                        <Link to={createPageUrl(`playlisteditor?id=${playlist.id}`)}>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <FileVideo className="w-3.5 h-3.5 mr-1" />
                            Conteúdos
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => deleteMutation.mutate(playlist.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Edit Playlist Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Playlist</DialogTitle>
          </DialogHeader>
          {editingPlaylist && (
            <div className="space-y-4">
              <div>
                <Label>Nome da Playlist *</Label>
                <Input
                  placeholder="Ex: Playlist Manhã"
                  value={editingPlaylist.name}
                  onChange={(e) => setEditingPlaylist({...editingPlaylist, name: e.target.value})}
                />
              </div>

              <div>
                <Label>Tela *</Label>
                <Select value={editingPlaylist.screen_id} onValueChange={(v) => setEditingPlaylist({...editingPlaylist, screen_id: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a tela" />
                  </SelectTrigger>
                  <SelectContent>
                    {screens.map(screen => (
                      <SelectItem key={screen.id} value={screen.id}>
                        {screen.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Tipo de Agendamento</Label>
                <Select value={editingPlaylist.schedule_type} onValueChange={(v) => setEditingPlaylist({...editingPlaylist, schedule_type: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="allday">O dia todo</SelectItem>
                    <SelectItem value="hourly">Por horário</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {editingPlaylist.schedule_type === 'hourly' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Hora Início</Label>
                    <Input
                      type="number" min="0" max="23"
                      value={editingPlaylist.start_hour}
                      onChange={(e) => setEditingPlaylist({...editingPlaylist, start_hour: parseInt(e.target.value)})}
                    />
                  </div>
                  <div>
                    <Label>Hora Fim</Label>
                    <Input
                      type="number" min="0" max="23"
                      value={editingPlaylist.end_hour}
                      onChange={(e) => setEditingPlaylist({...editingPlaylist, end_hour: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
              )}

              <Button onClick={handleUpdate} className="w-full bg-blue-600 hover:bg-blue-700">
                Salvar Alterações
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Playlist</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome da Playlist *</Label>
              <Input
                id="name"
                placeholder="Ex: Playlist Manhã"
                value={newPlaylist.name}
                onChange={(e) => setNewPlaylist({...newPlaylist, name: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="screen">Tela *</Label>
              <Select value={newPlaylist.screen_id} onValueChange={(v) => setNewPlaylist({...newPlaylist, screen_id: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a tela" />
                </SelectTrigger>
                <SelectContent>
                  {screens.map(screen => (
                    <SelectItem key={screen.id} value={screen.id}>
                      {screen.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="schedule_type">Tipo de Agendamento</Label>
              <Select 
                value={newPlaylist.schedule_type} 
                onValueChange={(v) => setNewPlaylist({...newPlaylist, schedule_type: v})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="allday">O dia todo</SelectItem>
                  <SelectItem value="hourly">Por horário</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newPlaylist.schedule_type === 'hourly' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_hour">Hora Início</Label>
                  <Input
                    id="start_hour"
                    type="number"
                    min="0"
                    max="23"
                    value={newPlaylist.start_hour}
                    onChange={(e) => setNewPlaylist({...newPlaylist, start_hour: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <Label htmlFor="end_hour">Hora Fim</Label>
                  <Input
                    id="end_hour"
                    type="number"
                    min="0"
                    max="23"
                    value={newPlaylist.end_hour}
                    onChange={(e) => setNewPlaylist({...newPlaylist, end_hour: parseInt(e.target.value)})}
                  />
                </div>
              </div>
            )}

            <Button onClick={handleCreate} className="w-full bg-blue-600 hover:bg-blue-700">
              Criar Playlist
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}