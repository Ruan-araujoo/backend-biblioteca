import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { routes } from './routes';
import { prisma } from './prisma';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', routes);

// REQUISITO PLUS: Robô de Alerta de Atraso (Roda todo dia às 08:00)
cron.schedule('0 8 * * *', async () => {
  const hoje = new Date();

  const atrasados = await prisma.emprestimos.findMany({
    where: {
      status: 'ATIVO',
      lembrete_auto: true,
      data_prevista: { lt: hoje },
    },
    include: { exemplares: { include: { livros: true } } },
  });

  for (const emp of atrasados) {
    const mensagem = `Olá! O prazo para devolução do livro "${emp.exemplares.livros.titulo}" venceu.`;

    await prisma.notificacoes.create({
      data: {
        emprestimo_id: emp.id,
        canal: 'EMAIL',
        destinatario: `responsavel.aluno${emp.aluno_id}@email.com`,
        mensagem,
        enviado: true,
        data_envio: new Date(),
      },
    });
  }
});

app.listen(3333, () => console.log('Servidor rodando na porta 3333'));
