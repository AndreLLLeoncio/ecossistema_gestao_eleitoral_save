const prisma = require('../../shared/prisma')

async function criarEndereco(logradouro, numero, complemento, bairro, cidade, uf, cep) {
  const endereco = await prisma.endereco.create({
    data: {
      logradouro: logradouro || null,
      numero: numero || null,
      complemento: complemento || null,
      bairro: bairro || null,
      cidade: cidade || null,
      uf: uf || null,
      cep: cep || null
    }
  })

  return endereco
}

async function obterEnderecoPorId(id) {
  const endereco = await prisma.endereco.findUnique({
    where: { id }
  })

  if (!endereco) {
    throw new Error('Endereço não encontrado')
  }

  return endereco
}

async function atualizarEndereco(id, logradouro, numero, complemento, bairro, cidade, uf, cep) {
  const endereco = await prisma.endereco.findUnique({
    where: { id }
  })

  if (!endereco) {
    throw new Error('Endereço não encontrado')
  }

  const enderecoAtualizado = await prisma.endereco.update({
    where: { id },
    data: {
      logradouro: logradouro !== undefined ? logradouro : endereco.logradouro,
      numero: numero !== undefined ? numero : endereco.numero,
      complemento: complemento !== undefined ? complemento : endereco.complemento,
      bairro: bairro !== undefined ? bairro : endereco.bairro,
      cidade: cidade !== undefined ? cidade : endereco.cidade,
      uf: uf !== undefined ? uf : endereco.uf,
      cep: cep !== undefined ? cep : endereco.cep
    }
  })

  return enderecoAtualizado
}

async function deletarEndereco(id) {
  const endereco = await prisma.endereco.findUnique({
    where: { id }
  })

  if (!endereco) {
    throw new Error('Endereço não encontrado')
  }

  await prisma.endereco.delete({
    where: { id }
  })

  return { message: 'Endereço deletado com sucesso' }
}

module.exports = {
  criarEndereco,
  obterEnderecoPorId,
  atualizarEndereco,
  deletarEndereco
}
