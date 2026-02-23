const prisma = require('../../shared/prisma')

async function iniciarEntrevista(questionarioId, usuarioId, pesquisadorId, latitude, longitude, dataInicio) {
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

  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId }
  })

  if (!usuario) {
    throw new Error('Usuário entrevistado não encontrado')
  }

  const pesquisador = await prisma.usuario.findUnique({
    where: { id: pesquisadorId }
  })

  if (!pesquisador) {
    throw new Error('Pesquisador não encontrado')
  }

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

  // Como dataInicio é String no banco, precisamos usar comparação de strings
  if (filtros.dataInicio || filtros.dataFim) {
    where.dataInicio = {}
    if (filtros.dataInicio) {
      where.dataInicio.gte = filtros.dataInicio
    }
    if (filtros.dataFim) {
      where.dataInicio.lte = filtros.dataFim
    }
  }

  console.log('Filtros aplicados:', JSON.stringify(where, null, 2))
  console.log('Filtros recebidos:', JSON.stringify(filtros, null, 2))

  // Debug: verificar todas as entrevistas do pesquisador (sem filtro de data)
  if (filtros.pesquisadorId && (filtros.dataInicio || filtros.dataFim)) {
    const todasDoPesquisador = await prisma.entrevista.findMany({
      where: { 
        pesquisadorId: filtros.pesquisadorId,
        finalizada: filtros.finalizada 
      },
      select: { id: true, dataInicio: true, finalizada: true },
      orderBy: { id: 'desc' },
      take: 20
    })
    console.log(`DEBUG: Total de entrevistas do pesquisador ${filtros.pesquisadorId} (finalizada=${filtros.finalizada}): ${todasDoPesquisador.length}`)
    todasDoPesquisador.forEach(e => {
      console.log(`  ID ${e.id}: ${e.dataInicio}`)
    })
  }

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

  console.log(`Total de entrevistas encontradas: ${entrevistas.length}`)
  
  // Log detalhado das datas
  console.log('Datas das entrevistas (primeiras 10):')
  entrevistas.slice(0, 10).forEach(e => {
    console.log(`  ID: ${e.id} | Pesquisador: ${e.pesquisadorId} | Finalizada: ${e.finalizada} | Início: ${e.dataInicio}`)
  })

  return entrevistas
}

async function responderQuestao(entrevistaId, questaoId, opcaoTexto, justificativa) {
  const entrevista = await prisma.entrevista.findUnique({
    where: { id: entrevistaId }
  })

  if (!entrevista) {
    throw new Error('Entrevista não encontrada')
  }

  if (entrevista.finalizada) {
    throw new Error('Entrevista já foi finalizada')
  }

  const questao = await prisma.questao.findUnique({
    where: { id: questaoId }
  })

  if (!questao || questao.questionarioId !== entrevista.questionarioId) {
    throw new Error('Questão não pertence a este questionário')
  }

  if (opcaoTexto) {
    const opcoes = Array.isArray(questao.opcoes) ? questao.opcoes : []
    const opcaoValida = opcoes.some(op => op.texto === opcaoTexto)
    
    if (!opcaoValida) {
      throw new Error('Opção inválida para esta questão')
    }
  }

  const respostaExistente = await prisma.resposta.findFirst({
    where: {
      entrevistaId,
      questaoId
    }
  })

  if (respostaExistente) {
    return await prisma.resposta.update({
      where: { id: respostaExistente.id },
      data: {
        opcaoTexto,
        justificativa
      }
    })
  }

  return await prisma.resposta.create({
    data: {
      entrevistaId,
      questaoId,
      opcaoTexto,
      justificativa
    }
  })
}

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
