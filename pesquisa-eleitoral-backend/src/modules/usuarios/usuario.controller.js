const {
  criarEntrevistado,
  obterEntrevistados,
  obterEntrevistadoPorId,
  atualizarEntrevistado,
  deletarEntrevistado,
  verificarEmailExistente
} = require('./usuario.service')

async function criarEntrevistadoController(req, res) {
  try {
    const { nome, email, telefone, idade, endereco } = req.body

    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' })
    }

    const resultado = await criarEntrevistado(nome, email, telefone, idade, endereco)
    res.status(201).json(resultado)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function listarEntrevistadosController(req, res) {
  try {
    const usuarios = await obterEntrevistados()
    res.json(usuarios)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function obterEntrevistadoController(req, res) {
  try {
    const { id } = req.params
    const usuario = await obterEntrevistadoPorId(parseInt(id))
    res.json(usuario)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function atualizarEntrevistadoController(req, res) {
  try {
    const { id } = req.params
    const { nome, telefone, idade, endereco } = req.body

    const usuario = await atualizarEntrevistado(parseInt(id), nome, telefone, idade, endereco)
    res.json(usuario)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function deletarEntrevistadoController(req, res) {
  try {
    const { id } = req.params
    const resultado = await deletarEntrevistado(parseInt(id))
    res.json(resultado)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function verificarEmailController(req, res) {
  try {
    const { email } = req.params
    const resultado = await verificarEmailExistente(email)
    res.json(resultado)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

module.exports = {
  criarEntrevistadoController,
  listarEntrevistadosController,
  obterEntrevistadoController,
  atualizarEntrevistadoController,
  deletarEntrevistadoController,
  verificarEmailController
}
