require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes = require('./modules/auth/auth.routes')
const usuarioRoutes = require('./modules/usuarios/usuario.routes')
const questionarioRoutes = require('./modules/questionarios/questionario.routes')
const respostaRoutes = require('./modules/respostas/resposta.routes')
const entrevistaRoutes = require('./modules/entrevistas/entrevista.routes')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/usuarios', usuarioRoutes)
app.use('/questionarios', questionarioRoutes)
app.use('/respostas', respostaRoutes)
app.use('/entrevistas', entrevistaRoutes)

app.listen(3000, () => {
  console.log('API Pesquisa Eleitoral rodando 🚀')
})
