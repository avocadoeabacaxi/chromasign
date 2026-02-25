import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Users, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export default function DesignerDashboard() {
  const [loading, setLoading] = useState(false);

  // Buscar métricas mais recentes
  const { data: metrics, isLoading, refetch } = useQuery({
    queryKey: ['designerMetrics'],
    queryFn: async () => {
      const result = await base44.entities.DesignerMetrics.list('-created_date', 1);
      return result[0] || null;
    },
  });

  // Atualizar manualmente
  const handleRefresh = async () => {
    setLoading(true);
    try {
      await base44.functions.invoke('fetchDesignerMetrics');
      toast.success('Métricas atualizadas!');
      refetch();
    } catch (error) {
      toast.error('Erro ao atualizar métricas');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-32 bg-slate-200 rounded"></div>
            <div className="h-32 bg-slate-200 rounded"></div>
            <div className="h-32 bg-slate-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const columnData = metrics?.column_data || {};
  const personData = metrics?.person_data || {};
  const completedCount = metrics?.completed_count || 0;
  const bottleneck = metrics?.bottleneck;
  const totalTasks = Object.values(columnData).reduce((sum, count) => sum + count, 0);

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard Designer</h1>
            <p className="text-slate-600 mt-1">
              Última atualização: {metrics?.date ? new Date(metrics.date).toLocaleDateString('pt-BR') : 'N/A'}
            </p>
          </div>
          <Button onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar Agora
          </Button>
        </div>

        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total de Tarefas</CardTitle>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{totalTasks}</div>
              <p className="text-xs text-slate-500 mt-1">Tarefas ativas no sistema</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Finalizadas</CardTitle>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{completedCount}</div>
              <p className="text-xs text-slate-500 mt-1">
                {totalTasks > 0 ? `${Math.round((completedCount / totalTasks) * 100)}%` : '0%'} do total
              </p>
            </CardContent>
          </Card>

          <Card className={bottleneck ? "border-orange-300 bg-orange-50" : ""}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Gargalo</CardTitle>
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              {bottleneck ? (
                <>
                  <div className="text-2xl font-bold text-slate-900">{bottleneck.column}</div>
                  <p className="text-xs text-slate-600 mt-1">{bottleneck.count} tarefas acumuladas</p>
                </>
              ) : (
                <div className="text-sm text-slate-500">Nenhum gargalo identificado</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Demanda por Coluna */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Demanda por Coluna
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(columnData).map(([column, count]) => {
                const percentage = totalTasks > 0 ? (count / totalTasks) * 100 : 0;
                const isBottleneck = bottleneck?.column === column;
                return (
                  <div key={column}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-slate-700">{column}</span>
                      <span className="text-slate-600">
                        {count} {isBottleneck && <span className="text-orange-600 ml-2">⚠️ Gargalo</span>}
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${isBottleneck ? 'bg-orange-500' : 'bg-blue-600'}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Demanda por Pessoa */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Demanda por Pessoa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(personData).map(([person, count]) => (
                <div key={person} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900">{person}</h4>
                      <p className="text-sm text-slate-600 mt-1">{count} tarefas</p>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">{count}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {!metrics && (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 mx-auto text-slate-400 mb-4" />
            <p className="text-slate-600">Nenhuma métrica disponível. Clique em "Atualizar Agora" para buscar dados.</p>
          </div>
        )}
      </div>
    </div>
  );
}