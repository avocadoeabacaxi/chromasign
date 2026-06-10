import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useUserPermission } from "@/hooks/useUserPermission";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, FileVideo, Globe, Image as ImageIcon, Upload, Loader2, Trash2, Calendar, Instagram, Cake, LayoutDashboard, Rss, Link, Eye, Pencil } from "lucide-react";
import { toast } from "sonner";
import ContentPreviewDialog from "@/components/contents/ContentPreviewDialog";
import ContentEditDialog from "@/components/contents/ContentEditDialog";

export default function Contents() {
  const [showDialog, setShowDialog] = useState(false);
  const [filterChannel, setFilterChannel] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [previewContent, setPreviewContent] = useState(null);
  const [editContent, setEditContent] = useState(null);
  const [newContent, setNewContent] = useState({
    title: "",
    type: "video",
    duration: 10,
    channel_id: "",
    html_content: ""
  });
  const queryClient = useQueryClient();
  const { filterContents } = useUserPermission();

  const { data: rawContents = [] } = useQuery({
    queryKey: ['contents'],
    queryFn: () => base44.entities.Content.list('-created_date')
  });

  const contents = filterContents(rawContents);

  const { data: channels = [] } = useQuery({
    queryKey: ['channels'],
    queryFn: () => base44.entities.Channel.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Content.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['contents']);
      setShowDialog(false);
      setNewContent({ title: "", type: "video", duration: 10, channel_id: "", html_content: "" });
      toast.success("Conteúdo criado com sucesso!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Content.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['contents']);
      toast.success("Conteúdo apagado com sucesso!");
    }
  });

  const updateChannelMutation = useMutation({
    mutationFn: ({ id, channel_id }) => base44.entities.Content.update(id, { channel_id }),
    onSuccess: () => {
      queryClient.invalidateQueries(['contents']);
      toast.success("Canal atualizado!");
    }
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setNewContent({ ...newContent, file_url });
      toast.success("Arquivo enviado!");
    } catch (error) {
      toast.error("Erro ao enviar arquivo");
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = () => {
    if (!newContent.title) {
      toast.error("Digite o título");
      return;
    }
    if (newContent.type === 'iframe' && !newContent.iframe_url) {
      toast.error("Digite a URL do link");
      return;
    }
    if (newContent.type !== 'html' && newContent.type !== 'calendar' && newContent.type !== 'instagram' && newContent.type !== 'birthday' && newContent.type !== 'designer' && newContent.type !== 'rss' && newContent.type !== 'iframe' && !newContent.file_url) {
      toast.error("Faça upload do arquivo");
      return;
    }
    createMutation.mutate(newContent);
  };

  const filteredContents = filterChannel === "all" 
    ? contents 
    : contents.filter(c => c.channel_id === filterChannel);

  const getTypeIcon = (type) => {
    switch(type) {
      case 'video': return <FileVideo className="w-5 h-5 text-blue-600" />;
      case 'html': return <Globe className="w-5 h-5 text-purple-600" />;
      case 'image': return <ImageIcon className="w-5 h-5 text-green-600" />;
      case 'calendar': return <Calendar className="w-5 h-5 text-orange-600" />;
      case 'instagram': return <Instagram className="w-5 h-5 text-pink-600" />;
      case 'birthday': return <Cake className="w-5 h-5 text-rose-600" />;
      case 'designer': return <LayoutDashboard className="w-5 h-5 text-indigo-600" />;
      case 'rss': return <Rss className="w-5 h-5 text-orange-600" />;
      case 'iframe': return <Link className="w-5 h-5 text-cyan-600" />;
      default: return <FileVideo className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'video': return 'bg-blue-100';
      case 'html': return 'bg-purple-100';
      case 'image': return 'bg-green-100';
      case 'calendar': return 'bg-orange-100';
      case 'instagram': return 'bg-pink-100';
      case 'birthday': return 'bg-rose-100';
      case 'designer': return 'bg-indigo-100';
      case 'rss': return 'bg-orange-100';
      case 'iframe': return 'bg-cyan-100';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Conteúdos</h1>
            <p className="text-slate-600 mt-1">Gerencie vídeos, HTML e imagens</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-5 h-5 mr-2" />
            Novo Conteúdo
          </Button>
        </div>

        <div className="mb-6">
          <Tabs value={filterChannel} onValueChange={setFilterChannel}>
            <TabsList className="bg-white">
              <TabsTrigger value="all">Todos</TabsTrigger>
              {channels.map(channel => (
                <TabsTrigger key={channel.id} value={channel.id}>
                  {channel.name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {filteredContents.length === 0 ? (
            <div className="text-center py-16">
              <FileVideo className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Nenhum conteúdo encontrado</h3>
              <p className="text-slate-600 mb-6">Adicione seu primeiro conteúdo</p>
              <Button onClick={() => setShowDialog(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-5 h-5 mr-2" />
                Novo Conteúdo
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Título</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Tipo</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Canal</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Duração</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContents.map((content) => {
                  const channel = channels.find(c => c.id === content.channel_id);
                  return (
                    <tr key={content.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg ${getTypeColor(content.type)} flex items-center justify-center flex-shrink-0`}>
                            {getTypeIcon(content.type)}
                          </div>
                          <span className="font-medium text-slate-900">{content.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 capitalize">{content.type}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <Select
                          value={content.channel_id || "none"}
                          onValueChange={(v) => updateChannelMutation.mutate({ id: content.id, channel_id: v === "none" ? "" : v })}
                        >
                          <SelectTrigger className="h-8 w-40 text-sm">
                            <SelectValue placeholder="—" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">—</SelectItem>
                            {channels.map(ch => (
                              <SelectItem key={ch.id} value={ch.id}>{ch.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{content.duration || 0}s</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-slate-600 hover:bg-slate-100"
                            onClick={() => setPreviewContent(content)}
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-blue-600 hover:bg-blue-50"
                            onClick={() => setEditContent(content)}
                            title="Editar"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:bg-red-50 hover:text-red-700"
                            onClick={() => deleteMutation.mutate(content.id)}
                            title="Apagar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ContentPreviewDialog
        content={previewContent}
        open={!!previewContent}
        onOpenChange={(o) => !o && setPreviewContent(null)}
      />

      <ContentEditDialog
        content={editContent}
        channels={channels}
        open={!!editContent}
        onOpenChange={(o) => !o && setEditContent(null)}
      />

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo Conteúdo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Nome do conteúdo"
                value={newContent.title}
                onChange={(e) => setNewContent({...newContent, title: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="type">Tipo *</Label>
              <Select value={newContent.type} onValueChange={(v) => setNewContent({...newContent, type: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="video">Vídeo</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="image">Imagem</SelectItem>
                  <SelectItem value="calendar">Agenda Google Calendar</SelectItem>
                  <SelectItem value="instagram">Instagram Stats</SelectItem>
                  <SelectItem value="birthday">Aniversariantes do Mês</SelectItem>
                  <SelectItem value="designer">Dashboard Designer</SelectItem>
                  <SelectItem value="rss">Feed RSS / Notícias</SelectItem>
                  <SelectItem value="iframe">Link / Site (iFrame)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newContent.type === 'calendar' ? (
              <div className="border-2 border-dashed rounded-lg p-6 text-center bg-orange-50">
                <Calendar className="w-12 h-12 text-orange-600 mx-auto mb-3" />
                <p className="text-sm text-slate-600">
                  Este conteúdo exibirá automaticamente os eventos do Google Calendar<br/>
                  dos próximos 3 dias de forma visual e organizada.
                </p>
              </div>
            ) : newContent.type === 'instagram' ? (
              <div className="border-2 border-dashed rounded-lg p-6 text-center bg-pink-50">
                <Instagram className="w-12 h-12 text-pink-600 mx-auto mb-3" />
                <p className="text-sm text-slate-600">
                  Este conteúdo exibirá estatísticas do Instagram em tempo real<br/>
                  com animação de fogos quando houver novos seguidores! 🎉
                </p>
              </div>
            ) : newContent.type === 'birthday' ? (
              <div className="border-2 border-dashed rounded-lg p-6 text-center bg-rose-50">
                <Cake className="w-12 h-12 text-rose-600 mx-auto mb-3" />
                <p className="text-sm text-slate-600">
                  Exibe os aniversariantes do mês atual com fogos no dia do aniversário! 🎂<br/>
                  Gerencie os aniversariantes na página "Aniversários".
                </p>
              </div>
            ) : newContent.type === 'designer' ? (
              <div className="border-2 border-dashed rounded-lg p-6 text-center bg-indigo-50">
                <LayoutDashboard className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
                <p className="text-sm text-slate-600">
                  Exibe o dashboard de métricas do designer com indicadores de demanda,<br/>
                  tarefas finalizadas e gargalos. Atualizado diariamente à meia-noite! 📊
                </p>
              </div>
            ) : newContent.type === 'rss' ? (
              <div>
                <div className="border-2 border-dashed rounded-lg p-6 text-center bg-orange-50 mb-4">
                  <Rss className="w-12 h-12 text-orange-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-600">
                    Exibe notícias de um feed RSS de forma moderna e visual.<br/>
                    As notícias são atualizadas automaticamente a cada 5 minutos.
                  </p>
                </div>
                <label className="block text-sm font-medium mb-1">URL do Feed RSS *</label>
                <input
                  type="url"
                  placeholder="https://exemplo.com/feed.xml"
                  value={newContent.rss_url || ''}
                  onChange={(e) => setNewContent({...newContent, rss_url: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            ) : newContent.type === 'iframe' ? (
              <div>
                <div className="border-2 border-dashed rounded-lg p-6 text-center bg-cyan-50 mb-4">
                  <Link className="w-12 h-12 text-cyan-600 mx-auto mb-3" />
                  <p className="text-sm text-slate-600">
                    Exibe qualquer site ou link dentro do player em tela cheia.<br/>
                    Atenção: alguns sites bloqueiam iframes.
                  </p>
                </div>
                <label className="block text-sm font-medium mb-1">URL do Link *</label>
                <input
                  type="url"
                  placeholder="https://exemplo.com"
                  value={newContent.iframe_url || ''}
                  onChange={(e) => setNewContent({...newContent, iframe_url: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            ) : newContent.type === 'html' ? (
              <div>
                <Label htmlFor="html">Conteúdo HTML</Label>
                <Textarea
                  id="html"
                  placeholder="Cole seu código HTML aqui ou URL da página"
                  value={newContent.html_content}
                  onChange={(e) => setNewContent({...newContent, html_content: e.target.value})}
                  rows={6}
                />
              </div>
            ) : (
              <div>
                <Label htmlFor="file">Arquivo *</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  {uploading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Enviando...</span>
                    </div>
                  ) : newContent.file_url ? (
                    <div>
                      <p className="text-green-600 mb-2">✓ Arquivo enviado</p>
                      <Button variant="outline" size="sm" onClick={() => document.getElementById('file-input').click()}>
                        Alterar arquivo
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                      <Button variant="outline" onClick={() => document.getElementById('file-input').click()}>
                        Selecionar Arquivo
                      </Button>
                    </div>
                  )}
                  <input
                    id="file-input"
                    type="file"
                    className="hidden"
                    accept={newContent.type === 'video' ? 'video/*' : 'image/*'}
                    onChange={handleFileUpload}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="duration">Duração (segundos)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={newContent.duration}
                  onChange={(e) => setNewContent({...newContent, duration: parseInt(e.target.value)})}
                />
              </div>
              <div>
                <Label htmlFor="channel">Canal</Label>
                <Select value={newContent.channel_id} onValueChange={(v) => setNewContent({...newContent, channel_id: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {channels.map(ch => (
                      <SelectItem key={ch.id} value={ch.id}>{ch.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={handleCreate} className="w-full bg-blue-600 hover:bg-blue-700">
              Criar Conteúdo
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}