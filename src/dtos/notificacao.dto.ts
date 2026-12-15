export interface EnviarEmailDTO {
  idEmprestimo: number;
  emailResponsavel: string;
  responsavelNome?: string;
  mensagem?: string;
}

export interface EnviarWhatsappDTO {
  idEmprestimo: number;
  telefoneResponsavel: string;
  responsavelNome?: string;
  mensagem?: string;
}
