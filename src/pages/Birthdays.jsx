import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Upload, Cake, Edit } from "lucide-react";
import { toast } from "sonner";

export default function Birthdays() {
  const [showDialog, setShowDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingBirthday, setEditingBirthday] = useState(null);
  const [newBirthday, setNewBirthday] = useState({
    name: "",
    birth_date: "",
    photo_url: ""
  });

  const queryClient = useQueryClient();

  const { data: birthdaysRaw = [] } = useQuery({
    queryKey: ['birthdays'],
    queryFn: () => base44.entities.Birthday.list()
  });

  const birthdays = [...birthdaysRaw].sort((a, b) => {
    const [, am, ad] = a.birth_date.split('-').map(Number);
    const [, bm, bd] = b.birth_date.split('-').map(Number);
    return am - bm || ad - bd;
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Birthday.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['birthdays']);
      setShowDialog(false);
      setEditingBirthday(null);
      setNewBirthday({ name: "", birth_date: "", photo_url: "" });
      toast.success("Aniversariante adicionado!");
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Birthday.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['birthdays']);
      setShowDialog(false);
      setEditingBirthday(null);
      setNewBirthday({ name: "", birth_date: "", photo_url: "" });
      toast.success("Aniversariante atualizado!");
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
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setNewBirthday({ ...newBirthday, photo_url: file_url });
    setUploading(false);
    toast.success("Foto enviada!");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newBirthday.name || !newBirthday.birth_date) {
      toast.error("Preencha nome e data de nascimento");
      return;
    }
    if (editingBirthday) {
      updateMutation.mutate({ id: editingBirthday.id, data: newBirthday });
    } else {
      createMutation.mutate(newBirthday);
    }
  };

  const handleEdit = (birthday) => {
    setEditingBirthday(birthday);
    setNewBirthday({
      name: birthday.name,
      birth_date: birthday.birth_date,
      photo_url: birthday.photo_url || ""
    });
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingBirthday(null);
    setNewBirthday({ name: "", birth_date: "", photo_url: "" });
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

        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {birthdays.map((birthday) => (
                <div key={birthday.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {birthday.photo_url ? (
                      <img
                        src={birthday.photo_url}
                        alt={birthday.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Cake className="w-8 h-8 text-pink-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">{birthday.name}</h3>
                    <p className="text-sm text-pink-600">🎂 {formatDate(birthday.birth_date)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(birthday)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => deleteMutation.mutate(birthday.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {birthdays.length === 0 && (
          <div className="text-center py-20">
            <Cake className="w-20 h-20 mx-auto text-pink-300 mb-4" />
            <p className="text-xl text-slate-500">Nenhum aniversariante cadastrado</p>
            <Button onClick={() => setShowDialog(true)} variant="outline" className="mt-4">
              Adicionar Primeiro Aniversariante
            </Button>
          </div>
        )}

        <Dialog open={showDialog} onOpenChange={handleCloseDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingBirthday ? 'Editar' : 'Adicionar'} Aniversariante</DialogTitle>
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
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingBirthday ? 'Salvar' : 'Adicionar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}