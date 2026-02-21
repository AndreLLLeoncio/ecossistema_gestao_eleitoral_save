const {
  criarEndereco,
  obterEnderecoPorId,
  atualizarEndereco,
  deletarEndereco
} = require('./endereco.service')

async function criarEnderecoController(req, res) {
  try {
    const { logradouro, numero, complemento, bairro, cidade, uf, cep } = req.body

    const endereco = await criarEndereco(logradouro, numero, complemento, bairro, cidade, uf, cep)
    res.status(201).json(endereco)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function obterEnderecoController(req, res) {
  try {
    const { id } = req.params
    const endereco = await obterEnderecoPorId(parseInt(id))
    res.json(endereco)
  } catch (erro) {
    res.status(404).json({ error: erro.message })
  }
}

async function atualizarEnderecoController(req, res) {
  try {
    const { id } = req.params
    const { logradouro, numero, complemento, bairro, cidade, uf, cep } = req.body

    const endereco = await atualizarEndereco(
      parseInt(id),
      logradouro,
      numero,
      complemento,
      bairro,
      cidade,
      uf,
      cep
    )
    res.json(endereco)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

async function deletarEnderecoController(req, res) {
  try {
    const { id } = req.params
    const resultado = await deletarEndereco(parseInt(id))
    res.json(resultado)
  } catch (erro) {
    res.status(400).json({ error: erro.message })
  }
}

module.exports = {
  criarEnderecoController,
  obterEnderecoController,
  atualizarEnderecoController,
  deletarEnderecoController
}
