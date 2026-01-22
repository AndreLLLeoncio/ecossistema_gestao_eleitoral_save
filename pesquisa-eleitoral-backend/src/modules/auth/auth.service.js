const prisma = require('../../shared/prisma')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

async function login(email, senha) {
  const usuario = await prisma.usuario.findUnique({
    where: { email },
    include: { perfil: true }
  })

  if (!usuario) {
    throw new Error('Usuário ou senha inválidos')
  }

  const senhaValida = await bcrypt.compare(senha, usuario.senha)
  if (!senhaValida) {
    throw new Error('Usuário ou senha inválidos')
  }

  const token = jwt.sign(
    {
      sub: usuario.id,
      perfil: usuario.perfil.nome
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  )

  return {
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil.nome
    },
    token
  }
}

async function signup(nome, email, senha, perfilId = 2) {
  // Verificar se email já existe
  const usuarioExistente = await prisma.usuario.findUnique({
    where: { email }
  })

  if (usuarioExistente) {
    throw new Error('Email já cadastrado')
  }

  // Criptografar senha
  const saltRounds = 10
  const senhaHash = await bcrypt.hash(senha, saltRounds)

  // Criar novo usuário
  const usuario = await prisma.usuario.create({
    data: {
      nome,
      email,
      senha: senhaHash,
      perfilId
    },
    include: { perfil: true }
  })

  return {
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil.nome
    },
    message: 'Usuário cadastrado com sucesso'
  }
}

module.exports = { login, signup }
