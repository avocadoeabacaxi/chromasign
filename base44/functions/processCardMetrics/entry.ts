import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Buscar todos os cards
    const cards = await base44.asServiceRole.entities.Card.list('', 10000);
    
    // Designers
    const designers = ['Carol', 'Karol', 'Arthur'];
    
    // Métricas por designer
    const designerMetrics = {};
    designers.forEach(d => {
      designerMetrics[d] = {
        total: 0,
        finalizados: 0,
        emAndamento: 0,
        atrasados: 0,
        tempoMedio: 0
      };
    });
    
    // Métricas por cliente
    const clienteMetrics = {};
    
    // Métricas por coluna com tempo médio
    const colunaMetrics = {};
    
    // Análise de cada card
    cards.forEach(card => {
      // Extrair cliente das tags
      let cliente = 'Sem Cliente';
      if (card.Tags) {
        const tags = card.Tags.split('|');
        cliente = tags[0] || 'Sem Cliente';
      }
      
      // Inicializar cliente
      if (!clienteMetrics[cliente]) {
        clienteMetrics[cliente] = {
          total: 0,
          finalizados: 0,
          emAndamento: 0,
          atrasados: 0
        };
      }
      clienteMetrics[cliente].total++;
      
      // Determinar designer baseado na coluna atual ou equipe
      let designer = null;
      const colunaAtual = card['Coluna atual'] || '';
      
      if (colunaAtual.toLowerCase().includes('carol')) designer = 'Carol';
      else if (colunaAtual.toLowerCase().includes('karol')) designer = 'Karol';
      else if (colunaAtual.toLowerCase().includes('arthur')) designer = 'Arthur';
      
      // Contar por designer
      if (designer && designerMetrics[designer]) {
        designerMetrics[designer].total++;
        
        if (colunaAtual === 'Finalizado') {
          designerMetrics[designer].finalizados++;
        } else {
          designerMetrics[designer].emAndamento++;
        }
      }
      
      // Contar por coluna com tempo médio
      if (colunaAtual) {
        if (!colunaMetrics[colunaAtual]) {
          colunaMetrics[colunaAtual] = {
            count: 0,
            tempos: [],
            tempoMedio: 0
          };
        }
        colunaMetrics[colunaAtual].count++;
        
        // Calcular tempo na coluna (usando última interação e criação)
        try {
          if (card['Criado em'] && card['Última interação']) {
            const criacao = new Date(card['Criado em'].split(' ')[0].split('/').reverse().join('-'));
            const ultimaInteracao = new Date(card['Última interação'].split(' ')[0].split('/').reverse().join('-'));
            const diffDias = Math.floor((ultimaInteracao - criacao) / (1000 * 60 * 60 * 24));
            if (diffDias >= 0) {
              colunaMetrics[colunaAtual].tempos.push(diffDias);
            }
          }
        } catch (e) {
          // Ignorar erros de parsing
        }
      }
      
      // Verificar atrasos
      if (card['Data de entrega']) {
        try {
          const dataEntrega = new Date(card['Data de entrega'].split('/').reverse().join('-'));
          const hoje = new Date();
          
          if (dataEntrega < hoje && colunaAtual !== 'Finalizado') {
            if (designer && designerMetrics[designer]) {
              designerMetrics[designer].atrasados++;
            }
            clienteMetrics[cliente].atrasados++;
          }
        } catch (e) {
          // Ignorar erros de parsing de data
        }
      }
      
      // Status do cliente
      if (colunaAtual === 'Finalizado') {
        clienteMetrics[cliente].finalizados++;
      } else {
        clienteMetrics[cliente].emAndamento++;
      }
    });
    
    // Calcular percentuais e ordenar clientes por demanda
    const clientesOrdenados = Object.entries(clienteMetrics)
      .map(([nome, metricas]) => ({
        nome,
        ...metricas,
        percentualConclusao: metricas.total > 0 
          ? Math.round((metricas.finalizados / metricas.total) * 100) 
          : 0,
        cargaTrabalho: metricas.emAndamento + metricas.atrasados
      }))
      .sort((a, b) => b.cargaTrabalho - a.cargaTrabalho);
    
    // Calcular tempo médio por coluna
    Object.keys(colunaMetrics).forEach(coluna => {
      const tempos = colunaMetrics[coluna].tempos;
      if (tempos.length > 0) {
        const soma = tempos.reduce((a, b) => a + b, 0);
        colunaMetrics[coluna].tempoMedio = Math.round(soma / tempos.length);
      }
      delete colunaMetrics[coluna].tempos; // Remover array de tempos
    });
    
    // Top colunas com mais cards
    const topColunas = Object.entries(colunaMetrics)
      .map(([coluna, data]) => ({ 
        coluna, 
        count: data.count, 
        tempoMedio: data.tempoMedio 
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
    
    // KPIs gerais
    const kpis = {
      totalCards: cards.length,
      finalizados: cards.filter(c => c['Coluna atual'] === 'Finalizado').length,
      emAndamento: cards.filter(c => c['Coluna atual'] !== 'Finalizado').length,
      taxaConclusao: cards.length > 0 
        ? Math.round((cards.filter(c => c['Coluna atual'] === 'Finalizado').length / cards.length) * 100)
        : 0
    };
    
    return Response.json({
      success: true,
      designerMetrics,
      clienteMetrics: clientesOrdenados,
      colunaMetrics: topColunas,
      kpis,
      ultimaAtualizacao: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro ao processar métricas:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});