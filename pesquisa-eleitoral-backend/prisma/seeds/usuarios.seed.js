const bcrypt = require('bcryptjs')

module.exports = async (prisma) => {
  console.log('🌱 Seed usuários')

  const adminPerfil = await prisma.perfil.findUnique({
    where: { nome: 'ADMIN' }
  })

  if (!adminPerfil) {
    throw new Error('Perfil ADMIN não encontrado')
  }

  const senhaHash = await bcrypt.hash('123456', 10)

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
}
