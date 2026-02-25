import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const LUMENVALE_API = 'https://api.ummense.com/api/v3/cards';
const API_TOKEN = 'SEU_TOKEN_AQUI'; // Você precisa pegar o token de autenticação do Lumenvale

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const today = new Date().toISOString().split('T')[0];

    // Buscar todos os cards ativos do Lumenvale
    const response = await fetch(LUMENVALE_API, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Erro ao buscar cards: ${response.status}`);
    }

    const cards = await response.json();

    // Métricas
    const columnData = {};
    const personData = {};
    const flowData = {};
    let completedCount = 0;
    let delayedCount = 0;
    const delayedCards = [];

    // Processar cada card
    cards.forEach(card => {
      // Coluna atual (última do array)
      const currentColumn = card.columns?.[card.columns.length - 1];
      if (currentColumn) {
        const columnName = currentColumn.name;
        columnData[columnName] = (columnData[columnName] || 0) + 1;
      }

      // Pessoas envolvidas
      card.users?.forEach(user => {
        const userName = user.fullname || 'Sem responsável';
        personData[userName] = (personData[userName] || 0) + 1;
      });

      // Fluxos
      card.flows?.forEach(flow => {
        const flowName = flow.name;
        flowData[flowName] = (flowData[flowName] || 0) + 1;
      });

      // Cards finalizados (última coluna tem ended_at)
      if (currentColumn?.ended_at || card.ended_at) {
        completedCount++;
      }

      // Cards atrasados (data de entrega passou)
      if (card.estimated_end_date || card.date?.end_date) {
        const dueDate = card.date?.end_date || card.estimated_end_date;
        if (dueDate && dueDate < today && !card.ended_at) {
          delayedCount++;
          delayedCards.push({
            name: card.name,
            due_date: dueDate,
            column: currentColumn?.name
          });
        }
      }
    });

    // Identificar gargalo (coluna com mais cards)
    let bottleneck = { column: '', count: 0 };
    Object.entries(columnData).forEach(([column, count]) => {
      if (count > bottleneck.count) {
        bottleneck = { column, count };
      }
    });

    // Identificar quem está mais atolado
    let mostBusy = { person: '', count: 0 };
    Object.entries(personData).forEach(([person, count]) => {
      if (count > mostBusy.count) {
        mostBusy = { person, count };
      }
    });

    // Salvar no banco
    const metrics = await base44.asServiceRole.entities.DesignerMetrics.create({
      date: today,
      column_data: columnData,
      person_data: personData,
      flow_data: flowData,
      completed_count: completedCount,
      delayed_count: delayedCount,
      delayed_cards: delayedCards,
      bottleneck: bottleneck,
      most_busy: mostBusy,
      total_cards: cards.length,
      raw_data: { total: cards.length, sample: cards.slice(0, 2) }
    });

    return Response.json({
      success: true,
      metrics: {
        total_cards: cards.length,
        total_columns: Object.keys(columnData).length,
        column_data: columnData,
        person_data: personData,
        flow_data: flowData,
        completed_count: completedCount,
        delayed_count: delayedCount,
        delayed_cards: delayedCards,
        bottleneck: bottleneck,
        most_busy: mostBusy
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