import dotenv from 'dotenv';
dotenv.config();

import cron from 'node-cron';
import { app } from './app';
import { notificacaoService } from './repositories/container';

const PORT = Number(process.env.PORT) || 3333;

// Agendador diário de lembretes automáticos (08:00 todos os dias)
cron.schedule('0 8 * * *', async () => {
  try {
    const total = await notificacaoService.processarLembretesAutomaticos();
    if (total > 0) {
      console.log(`[CRON] ${total} lembrete(s) automático(s) processado(s).`);
    }
  } catch (error) {
    console.error('[CRON] Erro ao processar lembretes automáticos:', error);
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('=====================================================');
  console.log('BIBLIOTECA CASA SÃO DOMINGOS SÁVIO • API REST SOLID');
  console.log('=====================================================');
  console.log(`Servidor rodando em:        http://localhost:${PORT}`);
  console.log(`Documentação Swagger UI:    http://localhost:${PORT}/api-docs`);
  console.log(`Healthcheck da aplicação:   http://localhost:${PORT}/api/health`);
  console.log('=====================================================');
});
