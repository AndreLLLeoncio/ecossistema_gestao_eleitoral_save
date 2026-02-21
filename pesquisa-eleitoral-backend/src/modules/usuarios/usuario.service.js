const prisma = require('../../shared/prisma')
const bcrypt = require('bcryptjs')

async function criarEntrevistado(nome, email, telefone = null, idade = null, cpf = null, enderecoId = null) {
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
      cpf: cpf || null,
      email: email || null,
      senha: senhaHash,
      telefone: telefone || null,
      idade,
      enderecoId: enderecoId || null,
      perfilId: perfilEntrevistado.id
    },
    include: { perfil: true, endereco: true }
  })

  return {
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      cpf: usuario.cpf,
      email: usuario.email,
      telefone: usuario.telefone,
      idade: usuario.idade,
      enderecoId: usuario.enderecoId,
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
      cpf: true,
      email: true,
      telefone: true,
      idade: true,
      enderecoId: true,
      endereco: true,
      perfil: true
    }
  })

  return usuarios
}

async function obterEntrevistadoPorId(id) {
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    include: { perfil: true, endereco: true }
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
    cpf: usuario.cpf,
    email: usuario.email,
    telefone: usuario.telefone,
    idade: usuario.idade,
    enderecoId: usuario.enderecoId,
    endereco: usuario.endereco,
    perfil: usuario.perfil.nome
  }
}

async function atualizarEntrevistado(id, nome, cpf, telefone, idade, enderecoId) {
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
      cpf: cpf !== undefined ? cpf : usuario.cpf,
      telefone: telefone !== undefined ? telefone : usuario.telefone,
      idade: idade !== undefined ? idade : usuario.idade,
      enderecoId: enderecoId !== undefined ? enderecoId : usuario.enderecoId
    },
    include: { perfil: true, endereco: true }
  })

  return {
    id: usuarioAtualizado.id,
    nome: usuarioAtualizado.nome,
    cpf: usuarioAtualizado.cpf,
    email: usuarioAtualizado.email,
    telefone: usuarioAtualizado.telefone,
    idade: usuarioAtualizado.idade,
    enderecoId: usuarioAtualizado.enderecoId,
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

async function atualizarUsuario(id, nome, cpf, telefone, idade, enderecoId) {
  const usuario = await prisma.usuario.findUnique({
    where: { id }
  })

  if (!usuario) {
    throw new Error('Usuário não encontrado')
  }

  const usuarioAtualizado = await prisma.usuario.update({
    where: { id },
    data: {
      nome: nome || usuario.nome,
      cpf: cpf !== undefined ? cpf : usuario.cpf,
      telefone: telefone !== undefined ? telefone : usuario.telefone,
      idade: idade !== undefined ? idade : usuario.idade,
      enderecoId: enderecoId !== undefined ? enderecoId : usuario.enderecoId
    },
    include: { perfil: true, endereco: true }
  })

  return {
    id: usuarioAtualizado.id,
    nome: usuarioAtualizado.nome,
    cpf: usuarioAtualizado.cpf,
    email: usuarioAtualizado.email,
    telefone: usuarioAtualizado.telefone,
    idade: usuarioAtualizado.idade,
    enderecoId: usuarioAtualizado.enderecoId,
    endereco: usuarioAtualizado.endereco,
    perfil: usuarioAtualizado.perfil.nome
  }
}

async function obterUsuarioPorId(id) {
  const usuario = await prisma.usuario.findUnique({
    where: { id },
    include: { perfil: true, endereco: true }
  })

  if (!usuario) {
    throw new Error('Usuário não encontrado')
  }

  return {
    id: usuario.id,
    nome: usuario.nome,
    cpf: usuario.cpf,
    email: usuario.email,
    telefone: usuario.telefone,
    idade: usuario.idade,
    enderecoId: usuario.enderecoId,
    endereco: usuario.endereco,
    perfil: usuario.perfil.nome
  }
}

module.exports = {
  criarEntrevistado,
  obterEntrevistados,
  obterEntrevistadoPorId,
  atualizarEntrevistado,
  deletarEntrevistado,
  verificarEmailExistente,
  atualizarUsuario,
  obterUsuarioPorId
}
