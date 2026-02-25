import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, Users, CheckCircle2, Clock, TrendingUp, AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function DesignerDashboard() {
  const { data: metrics, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['cardMetrics'],
    queryFn: async () => {
      const response = await base44.functions.invoke('processCardMetrics', {});
      return response.data;
    },
    refetchInterval: 60000, // Atualiza a cada minuto
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  if (!metrics?.success) {
    return (
      <div className="p-8">
        <div className="text-center text-red-600">
          Erro ao carregar métricas. Tente novamente.
        </div>
      </div>
    );
  }

  const { kpis, designerMetrics, clienteMetrics, colunaMetrics } = metrics;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Dashboard de Performance</h1>
            <p className="text-slate-600 mt-1">Análise completa de cards e designers</p>
          </div>
          <Button 
            onClick={() => refetch()} 
            disabled={isFetching}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>

        {/* KPIs Principais */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Total de Cards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{kpis.totalCards}</div>
              <p className="text-xs opacity-80 mt-1">Cards no sistema</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Finalizados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{kpis.finalizados}</div>
              <p className="text-xs opacity-80 mt-1">{kpis.taxaConclusao}% de conclusão</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Em Andamento</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{kpis.emAndamento}</div>
              <p className="text-xs opacity-80 mt-1">Cards ativos</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium opacity-90">Taxa de Sucesso</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{kpis.taxaConclusao}%</div>
              <p className="text-xs opacity-80 mt-1">Cards concluídos</p>
            </CardContent>
          </Card>
        </div>

        {/* Performance por Designer */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Performance por Designer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(designerMetrics).map(([nome, metricas]) => (
                <div key={nome} className="bg-gradient-to-br from-slate-50 to-white p-6 rounded-xl border-2 border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-slate-900">{nome}</h3>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      metricas.atrasados > 5 ? 'bg-red-100 text-red-700' :
                      metricas.atrasados > 2 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {metricas.atrasados > 0 ? `${metricas.atrasados} atrasados` : 'Em dia'}
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600">Total</span>
                      <span className="text-lg font-bold text-slate-900">{metricas.total}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Finalizados
                      </span>
                      <span className="text-lg font-semibold text-green-600">{metricas.finalizados}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-600 flex items-center gap-1">
                        <Clock className="w-4 h-4 text-orange-600" />
                        Em Andamento
                      </span>
                      <span className="text-lg font-semibold text-orange-600">{metricas.emAndamento}</span>
                    </div>
                  </div>
                  
                  {/* Barra de progresso */}
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <div className="flex justify-between text-xs text-slate-600 mb-2">
                      <span>Progresso</span>
                      <span>
                        {metricas.total > 0 ? Math.round((metricas.finalizados / metricas.total) * 100) : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${metricas.total > 0 ? (metricas.finalizados / metricas.total) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Termômetro por Cliente */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              Demanda por Cliente (Top 10)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {clienteMetrics.slice(0, 10).map((cliente, idx) => (
                <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h4 className="font-bold text-slate-900">{cliente.nome}</h4>
                      <p className="text-xs text-slate-600">
                        {cliente.total} cards • {cliente.finalizados} finalizados • {cliente.emAndamento} em andamento
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-slate-900">{cliente.cargaTrabalho}</div>
                      <div className="text-xs text-slate-600">carga atual</div>
                    </div>
                  </div>
                  
                  {/* Termômetro visual */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-slate-200 rounded-full h-3 overflow-hidden">
                      <div className="flex h-full">
                        <div 
                          className="bg-green-500 transition-all duration-500"
                          style={{ width: `${(cliente.finalizados / cliente.total) * 100}%` }}
                        />
                        <div 
                          className="bg-orange-400 transition-all duration-500"
                          style={{ width: `${(cliente.emAndamento / cliente.total) * 100}%` }}
                        />
                        <div 
                          className="bg-red-500 transition-all duration-500"
                          style={{ width: `${(cliente.atrasados / cliente.total) * 100}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 min-w-[50px] text-right">
                      {cliente.percentualConclusao}%
                    </span>
                  </div>
                  
                  {cliente.atrasados > 0 && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-red-600">
                      <AlertTriangle className="w-3 h-3" />
                      {cliente.atrasados} card(s) atrasado(s)
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Colunas */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Distribuição por Coluna (Top 10)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {colunaMetrics.map((col, idx) => (
                <div key={idx} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-medium text-slate-900">{col.coluna}</span>
                  <span className="text-2xl font-bold text-blue-600">{col.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}