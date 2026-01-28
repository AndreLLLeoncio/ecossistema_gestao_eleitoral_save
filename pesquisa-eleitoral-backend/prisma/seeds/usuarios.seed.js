const bcrypt = require('bcryptjs')

module.exports = async (prisma) => {
  console.log('🌱 Seed usuários')

  const adminPerfil = await prisma.perfil.findUnique({
    where: { nome: 'ADMIN' }
  })

  if (!adminPerfil) {
    throw new Error('Perfil ADMIN não encontrado')
  }

  const entrevistadoPerfil = await prisma.perfil.findUnique({
    where: { nome: 'ENTREVISTADO' }
  })

  if (!entrevistadoPerfil) {
    throw new Error('Perfil ENTREVISTADO não encontrado')
  }

  const senhaHash = await bcrypt.hash('123456', 10)

  // Criar usuário Admin
  await prisma.usuario.upsert({
    where: { email: 'admin@admin.com' },
    update: {},
    create: {
      nome: 'Administrador',
      email: 'admin@admin.com',
      senha: senhaHash,
      perfilId: adminPerfil.id
    }
  })

  // Criar usuário Anônimo padrão
  await prisma.usuario.upsert({
    where: { email: 'anonimo@anonimo.com' },
    update: {},
    create: {
      nome: 'Anônimo',
      email: 'anonimo@anonimo.com',
      senha: null,
      perfilId: entrevistadoPerfil.id
    }
  })

  console.log('✅ Usuário Admin e Anônimo criados')
}
