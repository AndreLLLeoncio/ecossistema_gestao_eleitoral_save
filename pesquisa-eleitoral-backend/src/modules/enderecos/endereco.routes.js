const express = require('express')
const router = express.Router()

const {
  criarEnderecoController,
  obterEnderecoController,
  atualizarEnderecoController,
  deletarEnderecoController
} = require('./endereco.controller')

router.post('/', criarEnderecoController)
router.get('/:id', obterEnderecoController)
router.put('/:id', atualizarEnderecoController)
router.delete('/:id', deletarEnderecoController)

module.exports = router
