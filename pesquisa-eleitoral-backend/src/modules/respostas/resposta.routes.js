const express = require('express')
const router = express.Router()

// TODO: implementar rotas de respostas
router.get('/', (req, res) => {
  res.json({ message: 'Respostas API' })
})

module.exports = router
