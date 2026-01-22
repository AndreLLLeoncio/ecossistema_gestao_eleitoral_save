const prisma = require('../../shared/prisma')

async function iniciarEntrevista(questionarioId, usuarioId, pesquisadorId) {
  // Validar questionário existe
  const questionario = await prisma.questionario.findUnique({
    where: { id: questionarioId },
    include: { questoes: true }
  })

  if (!questionario) {
    throw new Error('Questionário não encontrado')
  }

  if (!questionario.ativo) {
    throw new Error('Questionário não está ativo')
  }

  // Validar usuário entrevistado existe
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId }
  })

  if (!usuario) {
    throw new Error('Usuário entrevistado não encontrado')
  }

  // Validar pesquisador existe
  const pesquisador = await prisma.usuario.findUnique({
    where: { id: pesquisadorId }
  })

  if (!pesquisador) {
    throw new Error('Pesquisador não encontrado')
  }

  // Criar entrevista
  const entrevista = await prisma.entrevista.create({
    data: {
      questionarioId,
      usuarioId,
      pesquisadorId,
      dataInicio: new Date()
    },
    include: {
      questionario: {
        include: {
          questoes: {
            include: {
              opcoes: true
            }
          }
        }
      },
      usuario: true,
      pesquisador: true
    }
  })

  return entrevista
}

async function obterEntrevista(id) {
  const entrevista = await prisma.entrevista.findUnique({
    where: { id },
    include: {
      questionario: {
        include: {
          questoes: {
            include: {
              opcoes: true
            }
          }
        }
      },
      usuario: true,
      pesquisador: true,
      respostas: {
        include: {
          opcao: true
        }
      }
    }
  })

  if (!entrevista) {
    throw new Error('Entrevista não encontrada')
  }

  return entrevista
}

async function listarEntrevistas(filtros = {}) {
  const where = {}

  if (filtros.questionarioId) {
    where.questionarioId = filtros.questionarioId
  }

  if (filtros.usuarioId) {
    where.usuarioId = filtros.usuarioId
  }

  if (filtros.pesquisadorId) {
    where.pesquisadorId = filtros.pesquisadorId
  }

  if (filtros.finalizada !== undefined) {
    where.finalizada = filtros.finalizada
  }

  const entrevistas = await prisma.entrevista.findMany({
    where,
    include: {
      questionario: true,
      usuario: true,
      pesquisador: true,
      respostas: true
    },
    orderBy: {
      dataInicio: 'desc'
    }
  })

  return entrevistas
}

async function responderQuestao(entrevistaId, questaoId, opcaoId, justificativa) {
  // Validar entrevista
  const entrevista = await prisma.entrevista.findUnique({
    where: { id: entrevistaId }
  })

  if (!entrevista) {
    throw new Error('Entrevista não encontrada')
  }

  if (entrevista.finalizada) {
    throw new Error('Entrevista já foi finalizada')
  }

  // Validar questão pertence ao questionário
  const questao = await prisma.questao.findUnique({
    where: { id: questaoId }
  })

  if (!questao || questao.questionarioId !== entrevista.questionarioId) {
    throw new Error('Questão não pertence a este questionário')
  }

  // Validação por tipo de questão
  const tipo = (questao.tipo || '').toLowerCase()

  if (tipo === 'multipla_escolha') {
    if (!opcaoId) {
      throw new Error('opcaoId é obrigatório para questão de múltipla escolha')
    }
    const opcao = await prisma.opcao.findUnique({ where: { id: opcaoId } })
    if (!opcao || opcao.questaoId !== questaoId) {
      throw new Error('Opção inválida para esta questão')
    }
    // justificativa opcional
  } else if (tipo === 'aberta') {
    const texto = (justificativa || '').trim()
    if (!texto) {
      throw new Error('justificativa é obrigatória para questão aberta')
    }
    // garantir que opcaoId não seja usado em abertas
    opcaoId = null
    justificativa = texto
  }

  // Verificar se já respondeu essa questão
  const respostaExistente = await prisma.resposta.findFirst({
    where: {
      entrevistaId,
      questaoId
    }
  })

  if (respostaExistente) {
    // Atualizar resposta existente
    return await prisma.resposta.update({
      where: { id: respostaExistente.id },
      data: {
        opcaoId,
        justificativa
      },
      include: {
        opcao: true
      }
    })
  }

  // Criar nova resposta
  return await prisma.resposta.create({
    data: {
      entrevistaId,
      questaoId,
      opcaoId,
      justificativa
    },
    include: {
      opcao: true
    }
  })
}

// Responder várias questões de uma entrevista em lote
async function responderMultiplas(entrevistaId, respostas) {
  if (!Array.isArray(respostas) || respostas.length === 0) {
    throw new Error('Lista de respostas é obrigatória')
  }

  const entrevista = await prisma.entrevista.findUnique({ where: { id: entrevistaId } })
  if (!entrevista) {
    throw new Error('Entrevista não encontrada')
  }
  if (entrevista.finalizada) {
    throw new Error('Entrevista já foi finalizada')
  }

  const resultados = []
  for (const r of respostas) {
    const { questaoId, opcaoId, justificativa } = r
    if (!questaoId) {
      throw new Error('Cada item deve conter questaoId')
    }
    const resp = await responderQuestao(entrevistaId, questaoId, opcaoId, justificativa)
    resultados.push(resp)
  }
  return resultados
}

async function finalizarEntrevista(entrevistaId) {
  const entrevista = await prisma.entrevista.findUnique({
    where: { id: entrevistaId }
  })

  if (!entrevista) {
    throw new Error('Entrevista não encontrada')
  }

  if (entrevista.finalizada) {
    throw new Error('Entrevista já foi finalizada')
  }

  const atualizada = await prisma.entrevista.update({
    where: { id: entrevistaId },
    data: {
      finalizada: true,
      dataFim: new Date()
    },
    include: {
      questionario: true,
      usuario: true,
      respostas: {
        include: {
          opcao: true
        }
      }
    }
  })

  return atualizada
}

module.exports = {
  iniciarEntrevista,
  obterEntrevista,
  listarEntrevistas,
  responderQuestao,
  responderMultiplas,
  finalizarEntrevista
}
