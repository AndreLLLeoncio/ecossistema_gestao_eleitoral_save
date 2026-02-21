require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes = require('./modules/auth/auth.routes')
const usuarioRoutes = require('./modules/usuarios/usuario.routes')
const questionarioRoutes = require('./modules/questionarios/questionario.routes')
const respostaRoutes = require('./modules/respostas/resposta.routes')
const entrevistaRoutes = require('./modules/entrevistas/entrevista.routes')
const enderecoRoutes = require('./modules/enderecos/endereco.routes')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/usuarios', usuarioRoutes)
app.use('/questionarios', questionarioRoutes)
app.use('/respostas', respostaRoutes)
app.use('/entrevistas', entrevistaRoutes)
app.use('/enderecos', enderecoRoutes)

const server = app.listen(3000, () => {
  console.log('API Pesquisa Eleitoral rodando')
  console.log('Servidor escutando na porta 3000...')
})

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error('ERRO: Porta 3000 já está em uso!')
    console.error('Execute: netstat -ano | findstr :3000')
    console.error('Para matar: Stop-Process -Id <PID> -Force')
  } else {
    console.error('Erro no servidor:', error)
  }
  process.exit(1)
})

process.on('uncaughtException', (error) => {
  console.error('Erro não capturado:', error)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Promise rejeitada não tratada:', reason)
})

process.on('SIGTERM', () => {
  console.log('Encerrando servidor...')
  server.close()
})
