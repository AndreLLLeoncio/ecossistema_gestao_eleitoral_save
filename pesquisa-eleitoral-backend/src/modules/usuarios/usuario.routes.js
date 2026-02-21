const express = require('express')
const router = express.Router()

const {
  criarEntrevistadoController,
  listarEntrevistadosController,
  obterEntrevistadoController,
  atualizarEntrevistadoController,
  deletarEntrevistadoController,
  verificarEmailController,
  atualizarUsuarioController,
  obterUsuarioController
} = require('./usuario.controller')

router.post('/entrevistados', criarEntrevistadoController)
router.get('/entrevistados', listarEntrevistadosController)
router.get('/entrevistados/verificar-email/:email', verificarEmailController)
router.get('/entrevistados/:id', obterEntrevistadoController)
router.put('/entrevistados/:id', atualizarEntrevistadoController)
router.delete('/entrevistados/:id', deletarEntrevistadoController)
router.get('/:id', obterUsuarioController)
router.put('/:id', atualizarUsuarioController)

module.exports = router
