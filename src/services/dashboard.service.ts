
import {
    IExemplarRepository,
  } from '../repositories/exemplar.repository';
  
  import {
    IEmprestimoRepository,
  } from '../repositories/emprestimo.repository';
  
  export class DashboardService {
    constructor(
      private exemplarRepository: IExemplarRepository,
      private emprestimoRepository: IEmprestimoRepository
    ) {}
  
    async obterResumo() {
      const agora = new Date();
  
      // Prazo dos próximos 3 dias
      const dataLimite = new Date(agora);
      dataLimite.setDate(dataLimite.getDate() + 3);
  
      const [
        totalExemplares,
        emprestimos,
        emprestimosExpirando,
        emprestimosAtrasados,
      ] = await Promise.all([
        this.exemplarRepository.contarTotal(),
        this.emprestimoRepository.listar(),
        this.emprestimoRepository.listarPrazoExpirando(dataLimite),
        this.emprestimoRepository.listarAtrasados(agora),
      ]);
  
      // Empréstimos ativos e atrasados ainda representam livros emprestados
      const livrosEmprestados = emprestimos.filter(
        (emprestimo) =>
          emprestimo.status === 'ATIVO' ||
          emprestimo.status === 'ATRASADO'
      ).length;
  
      return {
        totalExemplares,
        livrosEmprestados,
        prazoExpirando: emprestimosExpirando.length,
        emAtraso: emprestimosAtrasados.length,
      };
    }
  }
  