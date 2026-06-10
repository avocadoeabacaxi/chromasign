import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Tag, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { useUserPermission } from "@/hooks/useUserPermission";

export default function Channels() {
  const { filterChannels } = useUserPermission();
  const [showDialog, setShowDialog] = useState(false);
  const [newChannel, setNewChannel] = useState({ name: "", description: "", color: "#3b82f6" });
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const queryClient = useQueryClient();

  const { data: rawChannels = [] } = useQuery({
    queryKey: ['channels'],
    queryFn: () => base44.entities.Channel.list('-created_date')
  });
  const channels = filterChannels(rawChannels);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Channel.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['channels']);
      setShowDialog(false);
      setNewChannel({ name: "", description: "", color: "#3b82f6" });
      toast.success("Canal criado com sucesso!");
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Channel.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['channels']);
      setEditingId(null);
      toast.success("Canal atualizado!");
    }
  });

  const handleCreate = () => {
    if (!newChannel.name) {
      toast.error("Digite o nome do canal");
      return;
    }
    createMutation.mutate(newChannel);
  };

  const startEdit = (channel) => {
    setEditingId(channel.id);
    setEditingName(channel.name);
  };

  const saveEdit = (channel) => {
    if (!editingName.trim()) return;
    updateMutation.mutate({ id: channel.id, data: { ...channel, name: editingName.trim() } });
  };

  const colors = [
    "#3b82f6", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b",
    "#ef4444", "#06b6d4", "#84cc16", "#f97316", "#6366f1"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Canais</h1>
            <p className="text-slate-600 mt-1">Organize seus conteúdos por categorias</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-5 h-5 mr-2" />
            Novo Canal
          </Button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {channels.length === 0 ? (
            <div className="text-center py-16">
              <Tag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhum canal criado</h3>
              <p className="text-slate-600 mb-6">Crie seu primeiro canal para organizar conteúdos</p>
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Novo Canal
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Canal</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Descrição</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {channels.map((channel) => (
                  <tr key={channel.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: `${channel.color}20` }}
                        >
                          <Tag className="w-4 h-4" style={{ color: channel.color }} />
                        </div>
                        {editingId === channel.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEdit(channel);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                              className="h-8 w-48"
                              autoFocus
                            />
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600" onClick={() => saveEdit(channel)}>
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400" onClick={() => setEditingId(null)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <span className="font-medium text-slate-900">{channel.name}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">{channel.description || '—'}</td>
                    <td className="px-4 py-3">
                      {editingId !== channel.id && (
                        <div className="flex justify-end">
                          <Button size="sm" variant="ghost" className="text-slate-500 hover:text-slate-700" onClick={() => startEdit(channel)}>
                            <Pencil className="w-3.5 h-3.5 mr-1" />
                            Renomear
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Canal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                placeholder="Ex: Promoções"
                value={newChannel.name}
                onChange={(e) => setNewChannel({...newChannel, name: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                placeholder="Descreva o canal"
                value={newChannel.description}
                onChange={(e) => setNewChannel({...newChannel, description: e.target.value})}
              />
            </div>
            <div>
              <Label>Cor</Label>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    className={`w-10 h-10 rounded-lg border-2 transition-all ${
                      newChannel.color === color ? 'border-slate-900 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewChannel({...newChannel, color})}
                  />
                ))}
              </div>
            </div>
            <Button onClick={handleCreate} className="w-full bg-blue-600 hover:bg-blue-700">
              Criar Canal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}