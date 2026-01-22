const questionarioService = require('./questionario.service')

async function criar(req, res) {
  try {
    const { titulo, questoes } = req.body

    // Validações
    if (!titulo) {
      return res.status(400).json({
        message: 'Título é obrigatório'
      })
    }

    if (!Array.isArray(questoes) || questoes.length === 0) {
      return res.status(400).json({
        message: 'Questionário deve ter pelo menos uma questão'
      })
    }

    // Validar cada questão
    for (const q of questoes) {
      if (!q.enunciado || !q.tipo) {
        return res.status(400).json({
          message: 'Cada questão deve ter enunciado e tipo'
        })
      }

      // Se for múltipla escolha, deve ter opções
      if (q.tipo === 'multipla_escolha' && (!q.opcoes || q.opcoes.length < 2)) {
        return res.status(400).json({
          message: 'Questão de múltipla escolha deve ter pelo menos 2 opções'
        })
      }
    }

    const resultado = await questionarioService.criarQuestionario(
      titulo,
      questoes
    )

    return res.status(201).json(resultado)

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

async function obter(req, res) {
  try {
    const { id } = req.params

    const resultado = await questionarioService.obterQuestionario(parseInt(id))
    return res.json(resultado)

  } catch (error) {
    return res.status(404).json({ message: error.message })
  }
}

async function listar(req, res) {
  try {
    const resultado = await questionarioService.listarQuestionarios()
    return res.json(resultado)

  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

async function atualizar(req, res) {
  try {
    const { id } = req.params
    const { titulo, ativo } = req.body

    const resultado = await questionarioService.atualizarQuestionario(
      parseInt(id),
      titulo,
      ativo
    )

    return res.json(resultado)

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

async function deletar(req, res) {
  try {
    const { id } = req.params

    const resultado = await questionarioService.deletarQuestionario(parseInt(id))
    return res.json(resultado)

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

module.exports = {
  criar,
  obter,
  listar,
  atualizar,
  deletar
}
