import * as db from '../services/db'

export async function criarQuestionarioTeste10Questoes() {
  await db.initializeDatabase()

  const questionario = {
    id: 100,
    titulo: 'Questionário de Teste - 10 Perguntas',
    ativo: true,
    criadoEm: new Date().toISOString(),
    questoes: Array.from({ length: 10 }).map((_, i) => ({
      id: 1000 + i,
      questionarioId: 100,
      enunciado: `Pergunta ${i + 1}: Qual sua opinião sobre o tema ${i + 1}?`,
      justificativa: '',
      opcoes: [
        { texto: 'Ótimo' },
        { texto: 'Bom' },
        { texto: 'Regular' },
        { texto: 'Ruim' },
      ],
    })),
  }
  await db.salvarQuestionariosLocal([questionario])
}
