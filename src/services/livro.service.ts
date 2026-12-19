
import { ILivroRepository } from '../repositories/livro.repository';
import { ICategoriaRepository } from '../repositories/categoria.repository';
import { IBuscaLivroExternoProvider } from './busca-livro-externo.service';
import {
  CriarLivroDTO,
  AtualizarLivroDTO,
  LivroExternoDTO,
} from '../dtos/livro.dto';
import { Livro } from '../models/livro.model';
import { AppError } from '../utils/AppError';

export class LivroService {
  constructor(
    private livroRepository: ILivroRepository,
    private categoriaRepository: ICategoriaRepository,
    private buscaExternaProvider: IBuscaLivroExternoProvider
  ) {}

  async criar(dados: CriarLivroDTO): Promise<Livro> {
    if (!dados.titulo?.trim()) {
      throw new AppError('O título do livro é obrigatório.', 400);
    }

    if (!dados.autor?.trim()) {
      throw new AppError('O autor do livro é obrigatório.', 400);
    }

    if (dados.categoriaId) {
      const categoria = await this.categoriaRepository.buscarPorId(
        Number(dados.categoriaId)
      );

      if (!categoria) {
        throw new AppError('Categoria informada não encontrada.', 404);
      }
    }

    return this.livroRepository.criar({
      isbn: dados.isbn?.trim() || undefined,
      titulo: dados.titulo.trim(),
      autor: dados.autor.trim(),
      editora: dados.editora?.trim() || undefined,
      ano: dados.ano ? Number(dados.ano) : undefined,
      descricao: dados.descricao?.trim() || undefined,
      capaUrl: dados.capaUrl?.trim() || undefined,
      categoriaId: dados.categoriaId
        ? Number(dados.categoriaId)
        : undefined,
    });
  }

  async listar(
    busca?: string
  ): Promise<{ livros: Livro[]; totalLivros: number }> {
    const livros = await this.livroRepository.listar(busca);
    const totalLivros = await this.livroRepository.contarTotal();

    return { livros, totalLivros };
  }

  async obterQuantidade(): Promise<{ totalLivros: number }> {
    const totalLivros = await this.livroRepository.contarTotal();

    return { totalLivros };
  }

  async buscarPorId(id: number): Promise<Livro> {
    const livro = await this.livroRepository.buscarPorId(id);

    if (!livro) {
      throw new AppError('Livro não encontrado.', 404);
    }

    return livro;
  }

  async atualizar(id: number, dados: AtualizarLivroDTO): Promise<Livro> {
    await this.buscarPorId(id);

    if (dados.categoriaId) {
      const categoria = await this.categoriaRepository.buscarPorId(
        Number(dados.categoriaId)
      );

      if (!categoria) {
        throw new AppError('Categoria informada não encontrada.', 404);
      }
    }

    const atualizado = await this.livroRepository.atualizar(id, dados);

    if (!atualizado) {
      throw new AppError('Erro ao atualizar o livro.', 500);
    }

    return atualizado;
  }

  async excluir(id: number): Promise<void> {
    await this.buscarPorId(id);

    const sucesso = await this.livroRepository.excluir(id);

    if (!sucesso) {
      throw new AppError(
        'Não é possível excluir esta obra porque existem exemplares com histórico de empréstimos.',
        409
      );
    }
  }

  async buscarExterno(termo: string): Promise<LivroExternoDTO[]> {
    return this.buscaExternaProvider.buscar(termo);
  }
}
