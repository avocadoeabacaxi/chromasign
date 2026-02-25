import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Upload, Cake } from "lucide-react";
import { toast } from "sonner";

export default function Birthdays() {
  const [showDialog, setShowDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newBirthday, setNewBirthday] = useState({
    name: "",
    birth_date: "",
    photo_url: ""
  });

  const queryClient = useQueryClient();

  const { data: birthdays = [] } = useQuery({
    queryKey: ['birthdays'],
    queryFn: () => base44.entities.Birthday.list('-birth_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Birthday.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['birthdays']);
      setShowDialog(false);
      setNewBirthday({ name: "", birth_date: "", photo_url: "" });
      toast.success("Aniversariante adicionado!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Birthday.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['birthdays']);
      toast.success("Aniversariante removido!");
    }
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const { data } = await base44.integrations.Core.UploadFile({ file });
    setNewBirthday({ ...newBirthday, photo_url: data.file_url });
    setUploading(false);
    toast.success("Foto enviada!");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newBirthday.name || !newBirthday.birth_date) {
      toast.error("Preencha nome e data de nascimento");
      return;
    }
    createMutation.mutate(newBirthday);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Cake className="w-8 h-8 text-pink-600" />
              Aniversariantes
            </h1>
            <p className="text-slate-600 mt-1">Gerencie os aniversariantes da empresa</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-pink-600 hover:bg-pink-700">
            <Plus className="w-5 h-5 mr-2" />
            Adicionar Aniversariante
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {birthdays.map((birthday) => (
            <Card key={birthday.id} className="overflow-hidden hover:shadow-xl transition-shadow">
              <CardContent className="p-0">
                <div className="aspect-square bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center relative">
                  {birthday.photo_url ? (
                    <img
                      src={birthday.photo_url}
                      alt={birthday.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Cake className="w-20 h-20 text-pink-300" />
                  )}
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => deleteMutation.mutate(birthday.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="p-4 text-center">
                  <h3 className="font-bold text-lg text-slate-900">{birthday.name}</h3>
                  <p className="text-sm text-pink-600 mt-1">🎂 {formatDate(birthday.birth_date)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {birthdays.length === 0 && (
          <div className="text-center py-20">
            <Cake className="w-20 h-20 mx-auto text-pink-300 mb-4" />
            <p className="text-xl text-slate-500">Nenhum aniversariante cadastrado</p>
            <Button onClick={() => setShowDialog(true)} variant="outline" className="mt-4">
              Adicionar Primeiro Aniversariante
            </Button>
          </div>
        )}

        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Aniversariante</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Nome</Label>
                <Input
                  value={newBirthday.name}
                  onChange={(e) => setNewBirthday({ ...newBirthday, name: e.target.value })}
                  placeholder="Nome completo"
                  required
                />
              </div>
              <div>
                <Label>Data de Nascimento</Label>
                <Input
                  type="date"
                  value={newBirthday.birth_date}
                  onChange={(e) => setNewBirthday({ ...newBirthday, birth_date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Foto</Label>
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                  {newBirthday.photo_url && (
                    <img src={newBirthday.photo_url} className="w-16 h-16 rounded object-cover" />
                  )}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  Adicionar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}