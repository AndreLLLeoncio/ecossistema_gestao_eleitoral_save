const express = require('express')
const router = express.Router()
const entrevistaController = require('./entrevista.controller')

router.post('/', entrevistaController.iniciar)
router.get('/', entrevistaController.listar)
router.get('/:id', entrevistaController.obter)
router.post('/:id/responder', entrevistaController.responder)
router.post('/:id/responder/batch', entrevistaController.responderBatch)
router.post('/:id/finalizar', entrevistaController.finalizar)

module.exports = router
