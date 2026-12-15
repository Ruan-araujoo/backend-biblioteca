import { ICategoriaRepository } from '../repositories/categoria.repository';
import { CriarCategoriaDTO, AtualizarCategoriaDTO } from '../dtos/categoria.dto';
import { Categoria } from '../models/categoria.model';
import { AppError } from '../utils/AppError';

export class CategoriaService {
  constructor(private categoriaRepository: ICategoriaRepository) {}

  async criar(dados: CriarCategoriaDTO): Promise<Categoria> {
    if (!dados.nome?.trim()) {
      throw new AppError('O nome da categoria é obrigatório.', 400);
    }

    const existente = await this.categoriaRepository.buscarPorNome(dados.nome.trim());
    if (existente) {
      throw new AppError('Já existe uma categoria cadastrada com este nome.', 409);
    }

    return this.categoriaRepository.criar(dados.nome.trim());
  }

  async listar(): Promise<Categoria[]> {
    return this.categoriaRepository.listar();
  }

  async buscarPorId(id: number): Promise<Categoria> {
    const categoria = await this.categoriaRepository.buscarPorId(id);
    if (!categoria) {
      throw new AppError('Categoria não encontrada.', 404);
    }
    return categoria;
  }

  async atualizar(id: number, dados: AtualizarCategoriaDTO): Promise<Categoria> {
    await this.buscarPorId(id);
    if (!dados.nome?.trim()) {
      throw new AppError('O nome da categoria é obrigatório.', 400);
    }

    const atualizada = await this.categoriaRepository.atualizar(id, dados.nome.trim());
    if (!atualizada) {
      throw new AppError('Não foi possível atualizar a categoria.', 500);
    }
    return atualizada;
  }

  async excluir(id: number): Promise<void> {
    await this.buscarPorId(id);
    const sucesso = await this.categoriaRepository.excluir(id);
    if (!sucesso) {
      throw new AppError('Não foi possível excluir a categoria (verifique se há livros vinculados).', 400);
    }
  }
}
