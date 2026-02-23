import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Tag } from "lucide-react";
import { toast } from "sonner";

export default function Channels() {
  const [showDialog, setShowDialog] = useState(false);
  const [newChannel, setNewChannel] = useState({ name: "", description: "", color: "#3b82f6" });
  const queryClient = useQueryClient();

  const { data: channels = [] } = useQuery({
    queryKey: ['channels'],
    queryFn: () => base44.entities.Channel.list('-created_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Channel.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['channels']);
      setShowDialog(false);
      setNewChannel({ name: "", description: "", color: "#3b82f6" });
      toast.success("Canal criado com sucesso!");
    }
  });

  const handleCreate = () => {
    if (!newChannel.name) {
      toast.error("Digite o nome do canal");
      return;
    }
    createMutation.mutate(newChannel);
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {channels.map((channel) => (
            <Card key={channel.id} className="hover:shadow-lg transition-all">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${channel.color}20` }}
                  >
                    <Tag className="w-5 h-5" style={{ color: channel.color }} />
                  </div>
                  <CardTitle className="text-lg">{channel.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">{channel.description || 'Sem descrição'}</p>
              </CardContent>
            </Card>
          ))}

          {channels.length === 0 && (
            <div className="col-span-full text-center py-16">
              <Tag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhum canal criado</h3>
              <p className="text-slate-600 mb-6">Crie seu primeiro canal para organizar conteúdos</p>
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Novo Canal
              </Button>
            </div>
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