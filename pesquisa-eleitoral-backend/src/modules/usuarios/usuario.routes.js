const express = require('express')
const router = express.Router()

const {
  criarEntrevistadoController,
  listarEntrevistadosController,
  obterEntrevistadoController,
  atualizarEntrevistadoController,
  deletarEntrevistadoController
} = require('./usuario.controller')

// Criar novo entrevistado
router.post('/entrevistados', criarEntrevistadoController)

// Listar todos os entrevistados
router.get('/entrevistados', listarEntrevistadosController)

// Obter entrevistado por ID
router.get('/entrevistados/:id', obterEntrevistadoController)

// Atualizar entrevistado
router.put('/entrevistados/:id', atualizarEntrevistadoController)

// Deletar entrevistado
router.delete('/entrevistados/:id', deletarEntrevistadoController)

module.exports = router
