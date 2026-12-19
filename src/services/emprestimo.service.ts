
import { IEmprestimoRepository } from '../repositories/emprestimo.repository';
import { IExemplarRepository } from '../repositories/exemplar.repository';
import { CriarEmprestimoDTO, DevolverEmprestimoDTO } from '../dtos/emprestimo.dto';
import { Emprestimo } from '../models/emprestimo.model';
import { AppError } from '../utils/AppError';

export class EmprestimoService {
  constructor(
    private emprestimoRepository: IEmprestimoRepository,
    private exemplarRepository: IExemplarRepository
  ) {}

  async registrarEmprestimo(dados: CriarEmprestimoDTO): Promise<{
    id: number;
    emprestimo: Emprestimo;
    mensagem: string;
    status: string;
  }> {
    const nomeAluno = dados.nomeAluno?.trim();
    const turmaSnapshot = dados.turmaSnapshot?.trim();

    if (!nomeAluno) {
      throw new AppError('O nome do aluno é obrigatório.', 400);
    }

    if (!turmaSnapshot) {
      throw new AppError('A turma do aluno é obrigatória.', 400);
    }

    if (!dados.exemplarId || Number.isNaN(Number(dados.exemplarId))) {
      throw new AppError('O identificador do exemplar (exemplarId) é obrigatório.', 400);
    }

    if (!dados.dataPrevista) {
      throw new AppError('A data prevista de devolução (dataPrevista) é obrigatória.', 400);
    }

    const exemplar = await this.exemplarRepository.buscarPorId(Number(dados.exemplarId));

    if (!exemplar) {
      throw new AppError('Exemplar não encontrado.', 404);
    }

    if (exemplar.status !== 'DISPONIVEL') {
      throw new AppError('Exemplar indisponível para empréstimo no momento.', 400);
    }

    const dataRetirada = dados.dataRetirada
      ? new Date(dados.dataRetirada)
      : new Date();

    const dataPrevista = new Date(dados.dataPrevista);

    if (Number.isNaN(dataRetirada.getTime())) {
      throw new AppError('Formato inválido para dataRetirada.', 400);
    }

    if (Number.isNaN(dataPrevista.getTime())) {
      throw new AppError('Formato inválido para dataPrevista.', 400);
    }

    const emprestimo = await this.emprestimoRepository.criarComAtualizacaoExemplar({
      alunoId: dados.alunoId ? Number(dados.alunoId) : null,
      nomeAluno,
      turmaSnapshot,
      exemplarId: exemplar.id,
      dataRetirada,
      dataPrevista,
      lembreteAuto: dados.lembreteAuto ?? true,
    });

    return {
      id: emprestimo.id,
      emprestimo,
      mensagem: 'Empréstimo registrado com sucesso!',
      status: emprestimo.status,
    };
  }

  async devolverPorEmprestimoId(
    emprestimoId: number,
    dados?: DevolverEmprestimoDTO
  ): Promise<{ emprestimo: Emprestimo; mensagem: string; status: string }> {
    const emprestimo = await this.emprestimoRepository.buscarPorId(emprestimoId);

    if (!emprestimo) {
      throw new AppError('Empréstimo não encontrado.', 404);
    }

    if (emprestimo.status === 'DEVOLVIDO') {
      throw new AppError('Este empréstimo já foi devolvido anteriormente.', 400);
    }

    const dataDevolucao = dados?.dataDevolucao
      ? new Date(dados.dataDevolucao)
      : new Date();

    if (Number.isNaN(dataDevolucao.getTime())) {
      throw new AppError('Formato inválido para dataDevolucao.', 400);
    }

    const atualizado = await this.emprestimoRepository.registrarDevolucao(
      emprestimo.id,
      emprestimo.exemplarId,
      dataDevolucao,
      dados?.observacaoDevolucao?.trim()
    );

    return {
      emprestimo: atualizado,
      mensagem: 'Livro devolvido com sucesso!',
      status: atualizado.status,
    };
  }

  async devolverPorExemplarId(
    exemplarId: number,
    dados?: DevolverEmprestimoDTO
  ): Promise<{ emprestimo: Emprestimo; mensagem: string; status: string }> {
    const emprestimoAtivo =
      await this.emprestimoRepository.buscarAtivoPorExemplarId(exemplarId);

    if (!emprestimoAtivo) {
      throw new AppError('Nenhum empréstimo ativo encontrado para este exemplar.', 404);
    }

    return this.devolverPorEmprestimoId(emprestimoAtivo.id, dados);
  }

  async listar(filtros?: {
    status?: string;
    alunoId?: number;
    turma?: string;
  }): Promise<Emprestimo[]> {
    return this.emprestimoRepository.listar(filtros);
  }

  async buscarPorId(id: number): Promise<Emprestimo> {
    const emprestimo = await this.emprestimoRepository.buscarPorId(id);

    if (!emprestimo) {
      throw new AppError('Empréstimo não encontrado.', 404);
    }

    return emprestimo;
  }

  async consultarPrazoExpirando(dias = 3, turma?: string) {
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() + dias);

    const emprestimos =
      await this.emprestimoRepository.listarPrazoExpirando(dataLimite, turma);

    return {
      emprestimos,
      dataLimite,
      total: emprestimos.length,
    };
  }
}
