import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, UserCog, Trash2, Settings, Monitor, FileVideo, X, Check, Tag, Cake } from "lucide-react";
import { toast } from "sonner";

export default function UserPermissions() {
  const [showDialog, setShowDialog] = useState(false);
  const [editingPerm, setEditingPerm] = useState(null);
  const queryClient = useQueryClient();

  const { data: permissions = [] } = useQuery({
    queryKey: ['user_permissions'],
    queryFn: () => base44.entities.UserPermission.list()
  });

  const { data: screens = [] } = useQuery({
    queryKey: ['screens'],
    queryFn: () => base44.entities.Screen.list()
  });

  const { data: contents = [] } = useQuery({
    queryKey: ['contents'],
    queryFn: () => base44.entities.Content.list()
  });

  const { data: channels = [] } = useQuery({
    queryKey: ['channels'],
    queryFn: () => base44.entities.Channel.list()
  });

  const saveMutation = useMutation({
    mutationFn: (data) => data.id
      ? base44.entities.UserPermission.update(data.id, data)
      : base44.entities.UserPermission.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['user_permissions']);
      setShowDialog(false);
      setEditingPerm(null);
      toast.success("Permissões salvas!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.UserPermission.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['user_permissions']);
      toast.success("Permissão removida!");
    }
  });

  const openCreate = () => {
    setEditingPerm({
      user_email: "",
      is_restricted: true,
      allowed_screen_ids: [],
      allowed_content_ids: [],
      allowed_channel_ids: [],
      can_see_birthdays: false
    });
    setShowDialog(true);
  };

  const openEdit = (perm) => {
    setEditingPerm({ ...perm });
    setShowDialog(true);
  };

  const toggleItem = (field, id) => {
    const list = editingPerm[field] || [];
    setEditingPerm({
      ...editingPerm,
      [field]: list.includes(id) ? list.filter(i => i !== id) : [...list, id]
    });
  };

  const selectAll = (field, items) => {
    setEditingPerm({ ...editingPerm, [field]: items.map(i => i.id) });
  };

  const clearAll = (field) => {
    setEditingPerm({ ...editingPerm, [field]: [] });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Permissões de Usuário</h1>
            <p className="text-slate-600 mt-1">Controle quais telas e conteúdos cada usuário pode visualizar</p>
          </div>
          <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-5 h-5 mr-2" />
            Nova Permissão
          </Button>
        </div>

        <div className="space-y-4">
          {permissions.map((perm) => {
            const screenCount = perm.allowed_screen_ids?.length || 0;
            const contentCount = perm.allowed_content_ids?.length || 0;
            return (
              <Card key={perm.id} className="hover:shadow-md transition-all">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <UserCog className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{perm.user_email}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {perm.is_restricted ? (
                            <>
                              <Badge variant="outline" className="text-xs">
                                <Monitor className="w-3 h-3 mr-1" />
                                {screenCount === 0 ? 'Todas as telas' : `${screenCount} tela(s)`}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                <FileVideo className="w-3 h-3 mr-1" />
                                {contentCount === 0 ? 'Todos os conteúdos' : `${contentCount} conteúdo(s)`}
                              </Badge>
                            </>
                          ) : (
                            <Badge className="bg-green-100 text-green-800 text-xs">Acesso total</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(perm)}>
                        <Settings className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50"
                        onClick={() => deleteMutation.mutate(perm.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {permissions.length === 0 && (
            <div className="text-center py-16">
              <UserCog className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhuma permissão configurada</h3>
              <p className="text-slate-600 mb-6">Por padrão todos os usuários veem tudo. Crie permissões para restringir o acesso.</p>
              <Button onClick={openCreate} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Nova Permissão
              </Button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={(v) => { setShowDialog(v); if (!v) setEditingPerm(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPerm?.id ? 'Editar Permissão' : 'Nova Permissão'}</DialogTitle>
          </DialogHeader>
          {editingPerm && (
            <div className="space-y-5">
              <div>
                <Label>Email do Usuário *</Label>
                <Input
                  placeholder="usuario@empresa.com"
                  value={editingPerm.user_email}
                  onChange={(e) => setEditingPerm({ ...editingPerm, user_email: e.target.value })}
                />
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <Switch
                  checked={editingPerm.is_restricted}
                  onCheckedChange={(v) => setEditingPerm({ ...editingPerm, is_restricted: v })}
                />
                <div>
                  <p className="font-medium text-sm">Restringir acesso</p>
                  <p className="text-xs text-slate-500">Quando ativo, apenas os itens selecionados abaixo serão visíveis</p>
                </div>
              </div>

              {editingPerm.is_restricted && (
                <>
                  {/* Screens */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-1"><Monitor className="w-4 h-4" /> Telas permitidas</Label>
                      <div className="flex gap-2">
                        <button className="text-xs text-blue-600 hover:underline" onClick={() => selectAll('allowed_screen_ids', screens)}>Todas</button>
                        <span className="text-xs text-slate-400">|</span>
                        <button className="text-xs text-slate-500 hover:underline" onClick={() => clearAll('allowed_screen_ids')}>Nenhuma</button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">Se nenhuma for selecionada, o usuário verá todas.</p>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-2">
                      {screens.map((screen) => {
                        const selected = (editingPerm.allowed_screen_ids || []).includes(screen.id);
                        return (
                          <button
                            key={screen.id}
                            onClick={() => toggleItem('allowed_screen_ids', screen.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-all border ${
                              selected ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {selected ? <Check className="w-4 h-4 text-blue-600 shrink-0" /> : <div className="w-4 h-4 border rounded shrink-0" />}
                            <span className="truncate">{screen.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Channels */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-1"><Tag className="w-4 h-4" /> Canais permitidos</Label>
                      <div className="flex gap-2">
                        <button className="text-xs text-blue-600 hover:underline" onClick={() => selectAll('allowed_channel_ids', channels)}>Todos</button>
                        <span className="text-xs text-slate-400">|</span>
                        <button className="text-xs text-slate-500 hover:underline" onClick={() => clearAll('allowed_channel_ids')}>Nenhum</button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">Se nenhum for selecionado, o usuário verá todos.</p>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-2">
                      {channels.map((channel) => {
                        const selected = (editingPerm.allowed_channel_ids || []).includes(channel.id);
                        return (
                          <button
                            key={channel.id}
                            onClick={() => toggleItem('allowed_channel_ids', channel.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-all border ${
                              selected ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {selected ? <Check className="w-4 h-4 text-blue-600 shrink-0" /> : <div className="w-4 h-4 border rounded shrink-0" />}
                            <span className="truncate">{channel.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Birthdays toggle */}
                  <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-lg">
                    <Switch
                      checked={editingPerm.can_see_birthdays || false}
                      onCheckedChange={(v) => setEditingPerm({ ...editingPerm, can_see_birthdays: v })}
                    />
                    <div className="flex items-center gap-2">
                      <Cake className="w-4 h-4 text-rose-600" />
                      <div>
                        <p className="font-medium text-sm">Mostrar Aniversariantes</p>
                        <p className="text-xs text-slate-500">Se desligado, o menu de Aniversariantes ficará oculto para este usuário</p>
                      </div>
                    </div>
                  </div>

                  {/* Contents */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-1"><FileVideo className="w-4 h-4" /> Conteúdos permitidos</Label>
                      <div className="flex gap-2">
                        <button className="text-xs text-blue-600 hover:underline" onClick={() => selectAll('allowed_content_ids', contents)}>Todos</button>
                        <span className="text-xs text-slate-400">|</span>
                        <button className="text-xs text-slate-500 hover:underline" onClick={() => clearAll('allowed_content_ids')}>Nenhum</button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">Se nenhum for selecionado, o usuário verá todos.</p>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-2">
                      {contents.map((content) => {
                        const selected = (editingPerm.allowed_content_ids || []).includes(content.id);
                        return (
                          <button
                            key={content.id}
                            onClick={() => toggleItem('allowed_content_ids', content.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg text-left text-sm transition-all border ${
                              selected ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {selected ? <Check className="w-4 h-4 text-blue-600 shrink-0" /> : <div className="w-4 h-4 border rounded shrink-0" />}
                            <span className="truncate">{content.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <Button
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => {
                  if (!editingPerm.user_email) { toast.error("Digite o email do usuário"); return; }
                  saveMutation.mutate(editingPerm);
                }}
                disabled={saveMutation.isPending}
              >
                Salvar Permissões
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}