const express = require('express')
const router = express.Router()

// TODO: implementar rotas de usuários
router.get('/', (req, res) => {
  res.json({ message: 'Usuarios API' })
})

module.exports = router
