const prisma = require('../../shared/prisma')

async function iniciarEntrevista(questionarioId, usuarioId, pesquisadorId, latitude, longitude, dataInicio) {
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

  // Criar entrevista com geolocalização
  const entrevista = await prisma.entrevista.create({
    data: {
      questionarioId,
      usuarioId,
      pesquisadorId,
      dataInicio: dataInicio || new Date().toISOString(),
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null
    },
    include: {
      questionario: {
        include: {
          questoes: true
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
          questoes: true
        }
      },
      usuario: true,
      pesquisador: true,
      respostas: true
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

  // Filtro por data
  if (filtros.dataInicio || filtros.dataFim) {
    where.dataInicio = {}
    if (filtros.dataInicio) {
      where.dataInicio.gte = filtros.dataInicio
    }
    if (filtros.dataFim) {
      where.dataInicio.lte = filtros.dataFim
    }
  }

  console.log('🔍 Filtros aplicados:', JSON.stringify(where, null, 2))

  const entrevistas = await prisma.entrevista.findMany({
    where,
    include: {
      questionario: {
        include: {
          questoes: true
        }
      },
      usuario: true,
      pesquisador: true,
      respostas: true
    },
    orderBy: {
      id: 'desc'
    }
  })

  console.log(`📊 Total de entrevistas encontradas: ${entrevistas.length}`)
  if (filtros.dataInicio || filtros.dataFim) {
    console.log('📅 Datas das entrevistas:', entrevistas.map(e => ({
      id: e.id,
      dataInicio: e.dataInicio,
      pesquisadorId: e.pesquisadorId,
    })))
  }

  return entrevistas
}

async function responderQuestao(entrevistaId, questaoId, opcaoTexto, justificativa) {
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

  // Validar que opcaoTexto é válido (está na lista de opções JSON)
  if (opcaoTexto) {
    const opcoes = Array.isArray(questao.opcoes) ? questao.opcoes : []
    const opcaoValida = opcoes.some(op => op.texto === opcaoTexto)
    
    if (!opcaoValida) {
      throw new Error('Opção inválida para esta questão')
    }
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
        opcaoTexto,
        justificativa
      }
    })
  }

  // Criar nova resposta
  return await prisma.resposta.create({
    data: {
      entrevistaId,
      questaoId,
      opcaoTexto,
      justificativa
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
    const { questaoId, opcaoTexto, justificativa } = r
    if (!questaoId) {
      throw new Error('Cada item deve conter questaoId')
    }
    const resp = await responderQuestao(entrevistaId, questaoId, opcaoTexto, justificativa)
    resultados.push(resp)
  }
  return resultados
}

async function finalizarEntrevista(entrevistaId, dataFim) {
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
      dataFim: dataFim || new Date().toISOString()
    },
    include: {
      questionario: true,
      usuario: true,
      respostas: true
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
