const prisma = require('../../shared/prisma')

async function criarQuestionario(titulo, questoes = []) {
  if (!titulo) {
    throw new Error('Título é obrigatório')
  }

  if (!Array.isArray(questoes) || questoes.length === 0) {
    throw new Error('Questionário deve ter pelo menos uma questão')
  }

  // Criar questionário com suas questões e opções
  const questionario = await prisma.questionario.create({
    data: {
      titulo,
      questoes: {
        create: questoes.map(q => ({
          enunciado: q.enunciado,
          tipo: q.tipo, // 'multipla_escolha', 'aberta', etc
          opcoes: {
            create: q.opcoes || [] // Apenas para múltipla escolha
          }
        }))
      }
    },
    include: {
      questoes: {
        include: {
          opcoes: true
        }
      }
    }
  })

  return questionario
}

async function obterQuestionario(id) {
  const questionario = await prisma.questionario.findUnique({
    where: { id },
    include: {
      questoes: {
        include: {
          opcoes: true
        }
      }
    }
  })

  if (!questionario) {
    throw new Error('Questionário não encontrado')
  }

  return questionario
}

async function listarQuestionarios() {
  return await prisma.questionario.findMany({
    include: {
      questoes: {
        include: {
          opcoes: true
        }
      }
    }
  })
}

async function atualizarQuestionario(id, titulo, ativo) {
  const questionario = await prisma.questionario.update({
    where: { id },
    data: {
      ...(titulo && { titulo }),
      ...(ativo !== undefined && { ativo })
    },
    include: {
      questoes: {
        include: {
          opcoes: true
        }
      }
    }
  })

  return questionario
}

async function deletarQuestionario(id) {
  // Prisma deleta em cascata automaticamente
  await prisma.questionario.delete({
    where: { id }
  })

  return { message: 'Questionário deletado com sucesso' }
}

module.exports = {
  criarQuestionario,
  obterQuestionario,
  listarQuestionarios,
  atualizarQuestionario,
  deletarQuestionario
}
