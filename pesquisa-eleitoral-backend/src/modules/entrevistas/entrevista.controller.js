const entrevistaService = require('./entrevista.service')

async function iniciar(req, res) {
  try {
    const { questionarioId, usuarioId, pesquisadorId, latitude, longitude, dataInicio } = req.body

    if (!questionarioId || !usuarioId || !pesquisadorId) {
      return res.status(400).json({
        message: 'questionarioId, usuarioId e pesquisadorId são obrigatórios'
      })
    }

    const resultado = await entrevistaService.iniciarEntrevista(
      questionarioId,
      usuarioId,
      pesquisadorId,
      latitude,
      longitude,
      dataInicio
    )
    return res.status(201).json(resultado)

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

async function obter(req, res) {
  try {
    const { id } = req.params

    const resultado = await entrevistaService.obterEntrevista(parseInt(id))
    return res.json(resultado)

  } catch (error) {
    return res.status(404).json({ message: error.message })
  }
}

async function listar(req, res) {
  try {
    const { questionarioId, usuarioId, pesquisadorId, finalizada, dataInicio, dataFim } = req.query

    const filtros = {}
    if (questionarioId) filtros.questionarioId = parseInt(questionarioId)
    if (usuarioId) filtros.usuarioId = parseInt(usuarioId)
    if (pesquisadorId) filtros.pesquisadorId = parseInt(pesquisadorId)
    if (finalizada !== undefined) filtros.finalizada = finalizada === 'true'
    if (dataInicio) filtros.dataInicio = dataInicio
    if (dataFim) filtros.dataFim = dataFim

    const resultado = await entrevistaService.listarEntrevistas(filtros)
    return res.json(resultado)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

async function responder(req, res) {
  try {
    const { id } = req.params
    const { questaoId, opcaoTexto, justificativa } = req.body

    if (!questaoId) {
      return res.status(400).json({
        message: 'questaoId é obrigatório'
      })
    }

    const resultado = await entrevistaService.responderQuestao(
      parseInt(id),
      questaoId,
      opcaoTexto,
      justificativa
    )

    return res.json(resultado)

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

async function responderBatch(req, res) {
  try {
    const { id } = req.params
    const { respostas } = req.body

    if (!Array.isArray(respostas) || respostas.length === 0) {
      return res.status(400).json({ message: 'respostas deve ser uma lista não vazia' })
    }

    const resultado = await entrevistaService.responderMultiplas(
      parseInt(id),
      respostas
    )

    return res.json({ total: resultado.length, respostas: resultado })

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

async function finalizar(req, res) {
  try {
    const { id } = req.params
    const { dataFim } = req.body

    const resultado = await entrevistaService.finalizarEntrevista(parseInt(id), dataFim)
    return res.json({
      message: 'Entrevista finalizada com sucesso',
      entrevista: resultado
    })

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

module.exports = {
  iniciar,
  obter,
  listar,
  responder,
  responderBatch,
  finalizar
}
