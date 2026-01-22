module.exports = async (prisma) => {
  console.log('🌱 Seed perfis')

  const perfis = ['ADMIN', 'PESQUISADOR', 'ENTREVISTADO']

  for (const nome of perfis) {
    await prisma.perfil.upsert({
      where: { nome },
      update: {},
      create: { nome }
    })
  }
}
