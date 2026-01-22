const express = require('express')
const router = express.Router()
const questionarioController = require('./questionario.controller')

router.post('/', questionarioController.criar)
router.get('/', questionarioController.listar)
router.get('/:id', questionarioController.obter)
router.put('/:id', questionarioController.atualizar)
router.delete('/:id', questionarioController.deletar)

module.exports = router
