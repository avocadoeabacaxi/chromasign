import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar, Instagram, Cake, LayoutDashboard, Rss, Link as LinkIcon, FileVideo, Globe } from "lucide-react";

export default function ContentPreviewDialog({ content, open, onOpenChange }) {
  if (!content) return null;

  const renderPreview = () => {
    switch (content.type) {
      case 'video':
        return content.file_url ? (
          <video src={content.file_url} controls className="w-full rounded-lg max-h-[60vh]" />
        ) : <p className="text-slate-500">Sem arquivo</p>;

      case 'image':
        return content.file_url ? (
          <img src={content.file_url} alt={content.title} className="w-full rounded-lg max-h-[60vh] object-contain" />
        ) : <p className="text-slate-500">Sem arquivo</p>;

      case 'html':
        return (
          <div className="bg-slate-900 text-slate-100 rounded-lg p-4 max-h-[60vh] overflow-auto">
            <pre className="text-xs whitespace-pre-wrap break-words">{content.html_content || 'Sem conteúdo HTML'}</pre>
          </div>
        );

      case 'iframe':
        return (
          <div>
            <p className="text-sm text-slate-600 mb-2 flex items-center gap-2">
              <LinkIcon className="w-4 h-4" /> {content.iframe_url}
            </p>
            {content.iframe_url && (
              <iframe src={content.iframe_url} className="w-full h-[60vh] rounded-lg border" title={content.title} />
            )}
          </div>
        );

      case 'rss':
        return (
          <div className="bg-orange-50 rounded-lg p-6 text-center">
            <Rss className="w-12 h-12 text-orange-600 mx-auto mb-3" />
            <p className="text-sm text-slate-600 mb-2">Feed RSS:</p>
            <p className="font-mono text-sm bg-white px-3 py-2 rounded border break-all">{content.rss_url || 'Sem URL'}</p>
          </div>
        );

      case 'calendar':
        return (
          <div className="bg-orange-50 rounded-lg p-6 text-center">
            <Calendar className="w-12 h-12 text-orange-600 mx-auto mb-3" />
            <p className="text-sm text-slate-600">Agenda do Google Calendar (próximos 3 dias)</p>
          </div>
        );

      case 'instagram':
        return (
          <div className="bg-pink-50 rounded-lg p-6 text-center">
            <Instagram className="w-12 h-12 text-pink-600 mx-auto mb-3" />
            <p className="text-sm text-slate-600">Estatísticas do Instagram em tempo real</p>
          </div>
        );

      case 'birthday':
        return (
          <div className="bg-rose-50 rounded-lg p-6 text-center">
            <Cake className="w-12 h-12 text-rose-600 mx-auto mb-3" />
            <p className="text-sm text-slate-600">Aniversariantes do mês</p>
          </div>
        );

      case 'designer':
        return (
          <div className="bg-indigo-50 rounded-lg p-6 text-center">
            <LayoutDashboard className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
            <p className="text-sm text-slate-600">Dashboard do designer</p>
          </div>
        );

      default:
        return <p className="text-slate-500">Visualização não disponível</p>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {content.title}
            <span className="text-xs font-normal text-slate-500 capitalize">({content.type})</span>
          </DialogTitle>
        </DialogHeader>
        <div className="mt-2">
          {renderPreview()}
        </div>
        <div className="text-xs text-slate-500 mt-2">
          Duração: {content.duration || 0}s
        </div>
      </DialogContent>
    </Dialog>
  );
}