const prisma = require('../../shared/prisma')
const bcrypt = require('bcryptjs')

async function criarEntrevistado(nome, email, telefone = null, idade = null, endereco = null) {
  if (email) {
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email }
    })

    if (usuarioExistente) {
      throw new Error('Email já cadastrado')
    }
  }

  const perfilEntrevistado = await prisma.perfil.findUnique({
    where: { nome: 'ENTREVISTADO' }
  })

  if (!perfilEntrevistado) {
    throw new Error('Perfil ENTREVISTADO não encontrado')
  }

  let senhaTemporaria = null
  let senhaHash = null
  
  if (email) {
    senhaTemporaria = Math.random().toString(36).slice(2, 10)
    senhaHash = await bcrypt.hash(senhaTemporaria, 10)
  }

  const usuario = await prisma.usuario.create({
    data: {
      nome,
      email: email || null,
      senha: senhaHash,
      telefone: telefone || null,
      idade,
      endereco,
      perfilId: perfilEntrevistado.id
    },
    include: { perfil: true }
  })

  return {
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      idade: usuario.idade,
      endereco: usuario.endereco,
      perfil: usuario.perfil.nome
    },
    senhaTemporaria,
    message: 'Entrevistado criado com sucesso'
  }
}

async function obterEntrevistados() {
  const perfilEntrevistado = await prisma.perfil.findUnique({
    where: { nome: 'ENTREVISTADO' }
  })

  if (!perfilEntrevistado) {
    throw new Error('Perfil ENTREVISTADO não encontrado')
  }

  const usuarios = await prisma.usuario.findMany({
    where: { perfilId: perfilEntrevistado.id },
    select: {
      id: true,
      nome: true,
      email: true,
      telefone: true,
      idade: true,
      endereco: true,
      perfil: true
    }
  })

  return usuarios
}

async function obterEntrevistadoPorId(id) {
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    include: { perfil: true }
  })

  if (!usuario) {
    throw new Error('Usuário não encontrado')
  }

  const perfilEntrevistado = await prisma.perfil.findUnique({
    where: { nome: 'ENTREVISTADO' }
  })

  if (usuario.perfilId !== perfilEntrevistado.id) {
    throw new Error('Usuário não é um entrevistado')
  }

  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone,
    idade: usuario.idade,
    endereco: usuario.endereco,
    perfil: usuario.perfil.nome
  }
}

async function atualizarEntrevistado(id, nome, telefone, idade, endereco) {
  const usuario = await prisma.usuario.findUnique({
    where: { id }
  })

  if (!usuario) {
    throw new Error('Usuário não encontrado')
  }

  const perfilEntrevistado = await prisma.perfil.findUnique({
    where: { nome: 'ENTREVISTADO' }
  })

  if (usuario.perfilId !== perfilEntrevistado.id) {
    throw new Error('Usuário não é um entrevistado')
  }

  const usuarioAtualizado = await prisma.usuario.update({
    where: { id },
    data: {
      nome: nome || usuario.nome,
      telefone: telefone !== undefined ? telefone : usuario.telefone,
      idade: idade !== undefined ? idade : usuario.idade,
      endereco: endereco || usuario.endereco
    },
    include: { perfil: true }
  })

  return {
    id: usuarioAtualizado.id,
    nome: usuarioAtualizado.nome,
    email: usuarioAtualizado.email,
    telefone: usuarioAtualizado.telefone,
    idade: usuarioAtualizado.idade,
    endereco: usuarioAtualizado.endereco,
    perfil: usuarioAtualizado.perfil.nome
  }
}

async function deletarEntrevistado(id) {
  const usuario = await prisma.usuario.findUnique({
    where: { id }
  })

  if (!usuario) {
    throw new Error('Usuário não encontrado')
  }

  const perfilEntrevistado = await prisma.perfil.findUnique({
    where: { nome: 'ENTREVISTADO' }
  })

  if (usuario.perfilId !== perfilEntrevistado.id) {
    throw new Error('Usuário não é um entrevistado')
  }

  await prisma.usuario.delete({
    where: { id }
  })

  return { message: 'Entrevistado deletado com sucesso' }
}

async function verificarEmailExistente(email) {
  if (!email) {
    return { existe: false }
  }

  const usuario = await prisma.usuario.findUnique({
    where: { email }
  })

  return { 
    existe: !!usuario,
    usuario: usuario ? {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email
    } : null
  }
}

module.exports = {
  criarEntrevistado,
  obterEntrevistados,
  obterEntrevistadoPorId,
  atualizarEntrevistado,
  deletarEntrevistado,
  verificarEmailExistente
}
