const express = require('express')
const router = express.Router()

const {
  criarEntrevistadoController,
  listarEntrevistadosController,
  obterEntrevistadoController,
  atualizarEntrevistadoController,
  deletarEntrevistadoController
} = require('./usuario.controller')

router.post('/entrevistados', criarEntrevistadoController)
router.get('/entrevistados', listarEntrevistadosController)
router.get('/entrevistados/:id', obterEntrevistadoController)
router.put('/entrevistados/:id', atualizarEntrevistadoController)
router.delete('/entrevistados/:id', deletarEntrevistadoController)

module.exports = router
