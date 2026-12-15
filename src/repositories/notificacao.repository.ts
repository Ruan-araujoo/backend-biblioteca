import { prisma } from '../config/database';
import { Notificacao } from '../models/notificacao.model';
import { Notificacao as NotificacaoPrisma } from '@prisma/client';

export interface CriarNotificacaoRepoInput {
  emprestimoId: number;
  canal: string;
  responsavelNome?: string;
  destinatario: string;
  mensagem: string;
  dataEnvio?: Date;
  enviado: boolean;
  erroDetalhe?: string;
}

export interface INotificacaoRepository {
  criar(dados: CriarNotificacaoRepoInput): Promise<Notificacao>;
  listarPorEmprestimo(emprestimoId: number): Promise<Notificacao[]>;
  listarTodas(): Promise<Notificacao[]>;
}

export class NotificacaoRepository implements INotificacaoRepository {
  private mapearParaDominio(item: NotificacaoPrisma): Notificacao {
    return {
      id: item.id,
      emprestimoId: item.emprestimoId,
      canal: item.canal,
      responsavelNome: item.responsavelNome || undefined,
      destinatario: item.destinatario,
      mensagem: item.mensagem,
      dataEnvio: item.dataEnvio || undefined,
      enviado: item.enviado,
      erroDetalhe: item.erroDetalhe || undefined,
      criadoEm: item.criadoEm,
    };
  }

  async criar(dados: CriarNotificacaoRepoInput): Promise<Notificacao> {
    const criada = await prisma.notificacao.create({
      data: {
        emprestimoId: dados.emprestimoId,
        canal: dados.canal,
        responsavelNome: dados.responsavelNome,
        destinatario: dados.destinatario,
        mensagem: dados.mensagem,
        dataEnvio: dados.dataEnvio,
        enviado: dados.enviado,
        erroDetalhe: dados.erroDetalhe,
      },
    });
    return this.mapearParaDominio(criada);
  }

  async listarPorEmprestimo(emprestimoId: number): Promise<Notificacao[]> {
    const lista = await prisma.notificacao.findMany({
      where: { emprestimoId },
      orderBy: { criadoEm: 'desc' },
    });
    return lista.map((n) => this.mapearParaDominio(n));
  }

  async listarTodas(): Promise<Notificacao[]> {
    const lista = await prisma.notificacao.findMany({
      orderBy: { criadoEm: 'desc' },
    });
    return lista.map((n) => this.mapearParaDominio(n));
  }
}
