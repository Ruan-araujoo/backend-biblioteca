import { prisma } from '../config/database';
import { Aluno } from '../models/aluno.model';

export class AlunoRepository {
  async listar(): Promise<Aluno[]> {
    const alunos = await prisma.aluno.findMany({
      where: { ativo: true },
      orderBy: { nome: 'asc' },
    });

    return alunos.map((aluno) => ({
      id: aluno.id,
      nome: aluno.nome,
      turma: aluno.turma,
      turno: aluno.turno,
      ativo: aluno.ativo,
      criadoEm: aluno.criadoEm,
    }));
  }
}
