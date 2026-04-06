import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Recebe os dados do webhook
    const data = await req.json();
    
    console.log('Dados recebidos do webhook:', data);
    
    // Processa os dados e salva no DesignerMetrics
    const processedData = {
      date: new Date().toISOString().split('T')[0],
      raw_data: data,
      column_data: {},
      person_data: {},
      completed_count: 0,
      bottleneck: {}
    };
    
    // Se os dados vierem em formato específico, processar aqui
    if (data.items) {
      const columnCount = {};
      const personCount = {};
      let completed = 0;
      
      data.items.forEach(item => {
        // Contar por coluna
        if (item.column) {
          columnCount[item.column] = (columnCount[item.column] || 0) + 1;
        }
        
        // Contar por pessoa
        if (item.assignee) {
          personCount[item.assignee] = (personCount[item.assignee] || 0) + 1;
        }
        
        // Contar finalizados
        if (item.status === 'completed' || item.done) {
          completed++;
        }
      });
      
      processedData.column_data = columnCount;
      processedData.person_data = personCount;
      processedData.completed_count = completed;
      
      // Identificar gargalo (coluna com mais itens)
      const maxColumn = Object.entries(columnCount).reduce((max, [col, count]) => 
        count > max.count ? { column: col, count } : max
      , { column: '', count: 0 });
      
      processedData.bottleneck = maxColumn;
    }
    
    // Salvar no banco
    await base44.asServiceRole.entities.DesignerMetrics.create(processedData);
    
    return Response.json({ 
      success: true, 
      message: 'Dados recebidos e processados com sucesso',
      received: data
    });
    
  } catch (error) {
    console.error('Erro ao processar webhook:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});