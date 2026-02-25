import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const FLEXHOOK_URL = 'https://001.flexhook.io/url';
const API_KEY = '5e6b1ae7-680d-4628-ba5b-cf19997b0e5c';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Buscar dados do Flexhook
    const response = await fetch(FLEXHOOK_URL, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Erro ao buscar dados: ${response.status}`);
    }

    const data = await response.json();

    // Processar dados
    const columnData = {};
    const personData = {};
    let completedCount = 0;

    // Analisar os dados (ajustar conforme estrutura real da API)
    if (data.cards || data.items) {
      const items = data.cards || data.items || [];
      
      items.forEach(item => {
        // Contar por coluna
        const column = item.column || item.status || 'Sem coluna';
        columnData[column] = (columnData[column] || 0) + 1;

        // Contar por pessoa
        const person = item.assignee || item.responsible || 'Não atribuído';
        personData[person] = (personData[person] || 0) + 1;

        // Contar finalizados
        if (item.status === 'done' || item.completed || column.toLowerCase().includes('concluí')) {
          completedCount++;
        }
      });
    }

    // Identificar gargalo (coluna com mais itens)
    let bottleneck = null;
    let maxItems = 0;
    Object.entries(columnData).forEach(([column, count]) => {
      if (count > maxItems) {
        maxItems = count;
        bottleneck = { column, count };
      }
    });

    // Salvar no banco de dados usando service role
    const metrics = await base44.asServiceRole.entities.DesignerMetrics.create({
      date: new Date().toISOString().split('T')[0],
      column_data: columnData,
      person_data: personData,
      completed_count: completedCount,
      bottleneck: bottleneck,
      raw_data: data
    });

    return Response.json({
      success: true,
      metrics: {
        column_data: columnData,
        person_data: personData,
        completed_count: completedCount,
        bottleneck: bottleneck
      }
    });

  } catch (error) {
    console.error('Erro:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});