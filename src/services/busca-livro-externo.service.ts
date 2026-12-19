import axios from 'axios';
import { LivroExternoDTO } from '../dtos/livro.dto';
import { AppError } from '../utils/AppError';

export interface IBuscaLivroExternoProvider {
  buscar(termo: string): Promise<LivroExternoDTO[]>;
}

export class OpenLibraryBuscaProvider implements IBuscaLivroExternoProvider {
  async buscar(termo: string): Promise<LivroExternoDTO[]> {
    const busca = termo?.trim();

    if (!busca) {
      throw new AppError('Informe o parâmetro de busca (ISBN ou título).', 400);
    }

    try {
      const isbn = busca.replace(/[\s-]/g, '');
      const ehIsbn = /^\d{10}(\d{3})?$/.test(isbn);

      const resposta = await axios.get('https://openlibrary.org/search.json', {
        params: {
          ...(ehIsbn ? { isbn } : { q: busca }),
          limit: 10,
          fields: 'title,author_name,isbn,publisher,first_publish_year,first_sentence,cover_i',
        },
        timeout: 10000,
      });

      const docs = resposta.data?.docs || [];

      const resultados = docs.map((item: any): LivroExternoDTO => {
        const isbns = Array.isArray(item.isbn) ? item.isbn : [];
        const isbnEncontrado = ehIsbn
          ? isbns.find((valor: string) => valor.replace(/[\s-]/g, '') === isbn)
          : isbns[0];

        return {
          isbn: isbnEncontrado || null,
          titulo: item.title || 'Título não informado',
          autor: Array.isArray(item.author_name)
            ? item.author_name.join(', ')
            : 'Desconhecido',
          editora: Array.isArray(item.publisher) && item.publisher.length
            ? item.publisher[0]
            : null,
          ano: item.first_publish_year || null,
          descricao: Array.isArray(item.first_sentence) && item.first_sentence.length
            ? item.first_sentence[0]
            : null,
          capaUrl: item.cover_i
            ? `https://covers.openlibrary.org/b/id/${item.cover_i}-L.jpg`
            : null,
        };
      });

      resultados.sort((a: LivroExternoDTO, b: LivroExternoDTO) => {
        const pontuacao = (item: LivroExternoDTO) =>
          (item.isbn ? 4 : 0) +
          (item.editora ? 2 : 0) +
          (item.capaUrl ? 2 : 0) +
          (item.ano ? 1 : 0);

        return pontuacao(b) - pontuacao(a);
      });

      return resultados;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new AppError('Falha ao consultar a API externa de livros.', 502);
    }
  }
}
