import React, { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ContentEditDialog({ content, channels, open, onOpenChange }) {
  const [form, setForm] = useState(null);
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (content) setForm({ ...content });
  }, [content]);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.entities.Content.update(content.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['contents']);
      toast.success("Conteúdo atualizado!");
      onOpenChange(false);
    },
    onError: () => toast.error("Erro ao atualizar")
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm({ ...form, file_url });
      toast.success("Arquivo enviado!");
    } catch {
      toast.error("Erro ao enviar arquivo");
    } finally {
      setUploading(false);
    }
  };

  if (!form) return null;

  const handleSave = () => {
    if (!form.title) {
      toast.error("Digite o título");
      return;
    }
    updateMutation.mutate({
      title: form.title,
      duration: form.duration,
      channel_id: form.channel_id,
      html_content: form.html_content,
      rss_url: form.rss_url,
      iframe_url: form.iframe_url,
      file_url: form.file_url
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Conteúdo</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Título *</Label>
            <Input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>

          <div>
            <Label>Tipo</Label>
            <Input value={form.type} disabled className="bg-slate-50 capitalize" />
          </div>

          {form.type === 'html' && (
            <div>
              <Label>Conteúdo HTML</Label>
              <Textarea
                rows={6}
                value={form.html_content || ''}
                onChange={(e) => setForm({ ...form, html_content: e.target.value })}
              />
            </div>
          )}

          {form.type === 'rss' && (
            <div>
              <Label>URL do Feed RSS</Label>
              <Input
                type="url"
                value={form.rss_url || ''}
                onChange={(e) => setForm({ ...form, rss_url: e.target.value })}
              />
            </div>
          )}

          {form.type === 'iframe' && (
            <div>
              <Label>URL do Link</Label>
              <Input
                type="url"
                value={form.iframe_url || ''}
                onChange={(e) => setForm({ ...form, iframe_url: e.target.value })}
              />
            </div>
          )}

          {(form.type === 'video' || form.type === 'image') && (
            <div>
              <Label>Arquivo</Label>
              <div className="border-2 border-dashed rounded-lg p-4 text-center">
                {uploading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Enviando...</span>
                  </div>
                ) : (
                  <>
                    {form.file_url && (
                      <p className="text-green-600 text-sm mb-2 truncate">✓ {form.file_url.split('/').pop()}</p>
                    )}
                    <Button variant="outline" size="sm" onClick={() => document.getElementById('edit-file-input').click()}>
                      <Upload className="w-4 h-4 mr-2" />
                      {form.file_url ? 'Alterar arquivo' : 'Selecionar arquivo'}
                    </Button>
                  </>
                )}
                <input
                  id="edit-file-input"
                  type="file"
                  className="hidden"
                  accept={form.type === 'video' ? 'video/*' : 'image/*'}
                  onChange={handleFileUpload}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Duração (segundos)</Label>
              <Input
                type="number"
                value={form.duration || 0}
                onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label>Canal</Label>
              <Select
                value={form.channel_id || "none"}
                onValueChange={(v) => setForm({ ...form, channel_id: v === "none" ? "" : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">—</SelectItem>
                  {channels.map(ch => (
                    <SelectItem key={ch.id} value={ch.id}>{ch.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending} className="flex-1 bg-blue-600 hover:bg-blue-700">
              {updateMutation.isPending ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}