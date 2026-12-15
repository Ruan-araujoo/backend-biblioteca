export type CanalNotificacao = 'EMAIL' | 'WHATSAPP';

export interface Notificacao {
  id: number;
  emprestimoId: number;
  canal: CanalNotificacao | string;
  responsavelNome?: string;
  destinatario: string;
  mensagem: string;
  dataEnvio?: Date;
  enviado: boolean;
  erroDetalhe?: string;
  criadoEm: Date;
}
