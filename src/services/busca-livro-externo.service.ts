import axios from 'axios';
import { LivroExternoDTO } from '../dtos/livro.dto';
import { AppError } from '../utils/AppError';

export interface IBuscaLivroExternoProvider {
  buscar(termo: string): Promise<LivroExternoDTO[]>;
}

export class OpenLibraryBuscaProvider implements IBuscaLivroExternoProvider {
  async buscar(termo: string): Promise<LivroExternoDTO[]> {
    if (!termo?.trim()) {
      throw new AppError('Informe o parâmetro de busca (ISBN ou título).', 400);
    }

    try {
      const resposta = await axios.get('https://openlibrary.org/search.json', {
        params: {
          q: termo.trim(),
          limit: 5,
        },
        timeout: 8000,
      });

      const docs = resposta.data?.docs || [];
      return docs.map((item: any) => {
        const isbn = Array.isArray(item.isbn) && item.isbn.length > 0 ? item.isbn[0] : null;
        return {
          isbn,
          titulo: item.title || 'Título não informado',
          autor: Array.isArray(item.author_name) ? item.author_name.join(', ') : 'Desconhecido',
          editora: Array.isArray(item.publisher) && item.publisher.length > 0 ? item.publisher[0] : null,
          ano: item.first_publish_year || null,
          descricao: Array.isArray(item.first_sentence) && item.first_sentence.length > 0 ? item.first_sentence[0] : null,
          capaUrl: item.cover_i ? `https://covers.openlibrary.org/b/id/${item.cover_i}-L.jpg` : null,
        };
      });
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new AppError('Falha ao consultar a API externa de livros.', 502);
    }
  }
}
