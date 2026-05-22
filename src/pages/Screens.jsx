import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useUserPermission } from "@/hooks/useUserPermission";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Monitor, Radio, MonitorOff, Copy, Check, ExternalLink, Link as LinkIcon, Trash2, RefreshCw, Pencil, Tag, X, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function Screens() {
  const [showDialog, setShowDialog] = useState(false);
  const [newScreen, setNewScreen] = useState({ name: "", location: "" });
  const [copiedCode, setCopiedCode] = useState(null);
  const [editingName, setEditingName] = useState(null); // { id, name }
  const [editingLocation, setEditingLocation] = useState(null); // { id, location }
  const [labelCode, setLabelCode] = useState(null); // { id, code }
  const queryClient = useQueryClient();
  const { filterScreens } = useUserPermission();

  const { data: rawScreens = [] } = useQuery({
    queryKey: ['screens'],
    queryFn: () => base44.entities.Screen.list('-created_date'),
    refetchInterval: 30000 // atualiza a cada 30s para refletir status real
  });

  const screens = filterScreens(rawScreens);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Screen.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['screens']);
      setShowDialog(false);
      setNewScreen({ name: "", location: "" });
      toast.success("Tela criada com sucesso!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Screen.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['screens']);
      toast.success("Tela apagada com sucesso!");
    }
  });

  const reloadMutation = useMutation({
    mutationFn: (id) => base44.entities.Screen.update(id, { reload_at: new Date().toISOString() }),
    onSuccess: () => toast.success("Comando de recarga enviado! 🔄")
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Screen.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['screens']);
      setEditingName(null);
      setLabelCode(null);
      toast.success("Tela atualizada!");
    }
  });

  const handleSaveName = () => {
    if (!editingName?.name?.trim()) { toast.error("Digite o nome"); return; }
    updateMutation.mutate({ id: editingName.id, data: { name: editingName.name } });
  };

  const handleSaveLocation = () => {
    updateMutation.mutate({ id: editingLocation.id, data: { location: editingLocation.location } });
    setEditingLocation(null);
  };

  const handleSavePairingCode = () => {
    if (!labelCode?.code?.trim()) { toast.error("Digite o código"); return; }
    updateMutation.mutate({ id: labelCode.id, data: { pairing_code: labelCode.code.toUpperCase() } });
  };

  const generatePairingCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleCreate = () => {
    if (!newScreen.name) {
      toast.error("Digite o nome da tela");
      return;
    }
    createMutation.mutate({
      ...newScreen,
      pairing_code: generatePairingCode(),
      status: 'paired'
    });
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Código copiado!");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Calcula status real: se last_connection foi há menos de 2min = online, senão offline/paired
  const getRealStatus = (screen) => {
    if (!screen.last_connection) return screen.status || 'paired';
    const diffMs = Date.now() - new Date(screen.last_connection).getTime();
    if (diffMs < 3 * 60 * 1000) return 'online';
    return 'offline';
  };

  const getStatusIcon = (screen) => {
    const status = getRealStatus(screen);
    switch(status) {
      case 'online': return <Radio className="w-5 h-5 text-green-500" />;
      case 'offline': return <MonitorOff className="w-5 h-5 text-red-500" />;
      default: return <Monitor className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (screen) => {
    const status = getRealStatus(screen);
    switch(status) {
      case 'online': return 'bg-green-100 text-green-800 border-green-200';
      case 'offline': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getStatusLabel = (screen) => getRealStatus(screen);

  const playerUrl = window.location.origin + "/player";

  const copyPlayerUrl = () => {
    navigator.clipboard.writeText(playerUrl);
    toast.success("Link do Player copiado!");
  };

  const openPlayerInNewTab = () => {
    window.open(playerUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Gerenciar Telas</h1>
            <p className="text-slate-600 mt-1">Crie e monitore suas telas de exibição</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-5 h-5 mr-2" />
            Nova Tela
          </Button>
        </div>

        {/* Player Link Section */}
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <LinkIcon className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-slate-900">Link do Player</h3>
                </div>
                <p className="text-sm text-slate-600 mb-3">
                  Abra este link em qualquer PC/dispositivo para instalar o player e parear com uma tela
                </p>
                <div className="flex items-center gap-2 bg-white p-3 rounded-lg border border-blue-200">
                  <code className="flex-1 text-sm text-slate-700 break-all">{playerUrl}</code>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={copyPlayerUrl} variant="outline" size="sm">
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar Link
                </Button>
                <Button onClick={openPlayerInNewTab} variant="outline" size="sm">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Abrir Player
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {screens.length === 0 ? (
            <div className="text-center py-16">
              <Monitor className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhuma tela cadastrada</h3>
              <p className="text-slate-600 mb-6">Crie sua primeira tela para começar</p>
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Nova Tela
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tela</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Localização</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Código</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Última Conexão</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {screens.map((screen) => (
                  <tr key={screen.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(screen)}
                        <span className="font-medium text-slate-900">{screen.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {editingLocation?.id === screen.id ? (
                        <div className="flex items-center gap-1">
                          <Input
                            value={editingLocation.location}
                            onChange={(e) => setEditingLocation({ ...editingLocation, location: e.target.value })}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSaveLocation(); if (e.key === 'Escape') setEditingLocation(null); }}
                            className="h-7 w-40 text-sm"
                            autoFocus
                          />
                          <Button size="icon" variant="ghost" className="h-6 w-6 text-green-600" onClick={handleSaveLocation}><Check className="w-3.5 h-3.5" /></Button>
                          <Button size="icon" variant="ghost" className="h-6 w-6 text-slate-400" onClick={() => setEditingLocation(null)}><X className="w-3.5 h-3.5" /></Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 group">
                          <span>{screen.location || '—'}</span>
                          <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100 text-slate-400"
                            onClick={() => setEditingLocation({ id: screen.id, location: screen.location || '' })}>
                            <Pencil className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <code className="font-mono font-bold text-slate-800">{screen.pairing_code}</code>
                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyCode(screen.pairing_code)}>
                          {copiedCode === screen.pairing_code ? <Check className="w-3 h-3 text-green-600" /> : <Copy className="w-3 h-3" />}
                        </Button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(screen)}`}>
                        {getStatusLabel(screen)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {screen.last_connection ? new Date(screen.last_connection).toLocaleString('pt-BR') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button size="sm" variant="ghost" className="text-xs text-slate-600"
                          onClick={() => { navigator.clipboard.writeText(window.location.origin + '/player?code=' + screen.pairing_code); toast.success('Link copiado!'); }}>
                          <Copy className="w-3 h-3 mr-1" />Link
                        </Button>
                        <Button size="sm" variant="ghost" className="text-xs text-blue-600"
                          onClick={() => reloadMutation.mutate(screen.id)}>
                          <RefreshCw className="w-3 h-3 mr-1" />Recarregar
                        </Button>
                        <Button size="sm" variant="ghost" className="text-xs text-slate-600"
                          onClick={() => setEditingName({ id: screen.id, name: screen.name })}>
                          <Pencil className="w-3 h-3 mr-1" />Renomear
                        </Button>
                        <Button size="sm" variant="ghost" className="text-xs text-purple-600"
                          onClick={() => setLabelCode({ id: screen.id, code: screen.pairing_code })}>
                          <Tag className="w-3 h-3 mr-1" />Etiqueta
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-600 h-7 w-7 p-0"
                          onClick={() => deleteMutation.mutate(screen.id)}>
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

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Tela</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome da Tela *</Label>
              <Input
                id="name"
                placeholder="Ex: Recepção Principal"
                value={newScreen.name}
                onChange={(e) => setNewScreen({...newScreen, name: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="location">Localização</Label>
              <Input
                id="location"
                placeholder="Ex: 1º Andar - Sala 101"
                value={newScreen.location}
                onChange={(e) => setNewScreen({...newScreen, location: e.target.value})}
              />
            </div>
            <Button onClick={handleCreate} className="w-full bg-blue-600 hover:bg-blue-700">
              Criar Tela
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Renomear tela */}
      <Dialog open={!!editingName} onOpenChange={() => setEditingName(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renomear Tela</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Novo Nome</Label>
              <Input
                placeholder="Ex: Recepção Principal"
                value={editingName?.name || ""}
                onChange={(e) => setEditingName({ ...editingName, name: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
              />
            </div>
            <Button onClick={handleSaveName} className="w-full bg-blue-600 hover:bg-blue-700">
              Salvar Nome
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Código de etiqueta */}
      <Dialog open={!!labelCode} onOpenChange={() => setLabelCode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Código de Etiqueta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Informe o código impresso na etiqueta de identificação da tela. Ele será usado como código de pareamento.
            </p>
            <div>
              <Label>Código da Etiqueta</Label>
              <Input
                placeholder="Ex: ABC123"
                value={labelCode?.code || ""}
                onChange={(e) => setLabelCode({ ...labelCode, code: e.target.value.toUpperCase() })}
                onKeyDown={(e) => e.key === 'Enter' && handleSavePairingCode()}
                className="font-mono text-lg tracking-widest"
              />
            </div>
            <Button onClick={handleSavePairingCode} className="w-full bg-purple-600 hover:bg-purple-700">
              <Tag className="w-4 h-4 mr-2" />
              Aplicar Código
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}