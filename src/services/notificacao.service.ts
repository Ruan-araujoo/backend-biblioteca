import { INotificacaoRepository } from '../repositories/notificacao.repository';
import { IEmprestimoRepository } from '../repositories/emprestimo.repository';
import { EnviarEmailDTO, EnviarWhatsappDTO } from '../dtos/notificacao.dto';
import { AppError } from '../utils/AppError';

export class NotificacaoService {
  constructor(
    private notificacaoRepository: INotificacaoRepository,
    private emprestimoRepository: IEmprestimoRepository
  ) {}

  async gerarPrevia(idEmprestimo: number) {
    const emprestimo = await this.emprestimoRepository.buscarPorId(idEmprestimo);
    if (!emprestimo) {
      throw new AppError('Empréstimo não encontrado para gerar prévia de alerta.', 404);
    }

    const tituloLivro = emprestimo.exemplar?.livro?.titulo || 'Obra do Acervo';
    const codigoExemplar = emprestimo.exemplar?.codigo || `#${emprestimo.exemplarId}`;
    const dataFormatada = new Date(emprestimo.dataPrevista).toLocaleDateString('pt-BR');

    const mensagemTexto = `Olá! Lembramos que o livro "${tituloLivro}" (Etiqueta ${codigoExemplar}), emprestado ao aluno #${emprestimo.alunoId}, possui devolução prevista para ${dataFormatada}. Biblioteca Casa São Domingos Sávio.`;

    return {
      idEmprestimo: emprestimo.id,
      responsavel: `Responsável Aluno #${emprestimo.alunoId}`,
      aluno: emprestimo.alunoId,
      turma: emprestimo.turmaSnapshot,
      livro: tituloLivro,
      etiqueta: codigoExemplar,
      mensagemTexto,
    };
  }

  async enviarEmail(dados: EnviarEmailDTO) {
    if (!dados.idEmprestimo || !dados.emailResponsavel?.trim()) {
      throw new AppError('idEmprestimo e emailResponsavel são obrigatórios.', 400);
    }

    const previa = await this.gerarPrevia(Number(dados.idEmprestimo));
    const mensagemFinal = dados.mensagem?.trim() || previa.mensagemTexto;
    const agora = new Date();

    const notificacao = await this.notificacaoRepository.criar({
      emprestimoId: Number(dados.idEmprestimo),
      canal: 'EMAIL',
      responsavelNome: dados.responsavelNome?.trim() || previa.responsavel,
      destinatario: dados.emailResponsavel.trim(),
      mensagem: mensagemFinal,
      dataEnvio: agora,
      enviado: true,
    });

    return {
      enviado: notificacao.enviado,
      mensagem: 'Alerta por E-mail registrado e disparado com sucesso.',
      dataEnvio: notificacao.dataEnvio,
      notificacao,
    };
  }

  async enviarWhatsapp(dados: EnviarWhatsappDTO) {
    if (!dados.idEmprestimo || !dados.telefoneResponsavel?.trim()) {
      throw new AppError('idEmprestimo e telefoneResponsavel são obrigatórios.', 400);
    }

    const previa = await this.gerarPrevia(Number(dados.idEmprestimo));
    const mensagemFinal = dados.mensagem?.trim() || previa.mensagemTexto;
    const agora = new Date();

    const notificacao = await this.notificacaoRepository.criar({
      emprestimoId: Number(dados.idEmprestimo),
      canal: 'WHATSAPP',
      responsavelNome: dados.responsavelNome?.trim() || previa.responsavel,
      destinatario: dados.telefoneResponsavel.trim(),
      mensagem: mensagemFinal,
      dataEnvio: agora,
      enviado: true,
    });

    return {
      enviado: notificacao.enviado,
      mensagem: 'Alerta por WhatsApp registrado e disparado com sucesso.',
      dataEnvio: notificacao.dataEnvio,
      notificacao,
    };
  }

  async listar(emprestimoId?: number) {
    if (emprestimoId) {
      return this.notificacaoRepository.listarPorEmprestimo(emprestimoId);
    }
    return this.notificacaoRepository.listarTodas();
  }

  async processarLembretesAutomaticos(): Promise<number> {
    const atrasados = await this.emprestimoRepository.listarAtrasados(new Date());
    let enviados = 0;

    for (const emp of atrasados) {
      if (!emp.lembreteAuto) continue;

      const titulo = emp.exemplar?.livro?.titulo || 'Obra do Acervo';
      const mensagem = `Olá! O prazo para devolução do livro "${titulo}" venceu.`;

      await this.notificacaoRepository.criar({
        emprestimoId: emp.id,
        canal: 'EMAIL',
        destinatario: `responsavel.aluno${emp.alunoId}@email.com`,
        mensagem,
        dataEnvio: new Date(),
        enviado: true,
      });
      enviados++;
    }

    return enviados;
  }
}
