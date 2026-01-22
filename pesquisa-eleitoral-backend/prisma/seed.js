require('dotenv').config()
const prisma = require('../src/shared/prisma')

async function main() {
  console.log('🌱 Iniciando seeds...')

  await require('./seeds/perfis.seed')(prisma)
  await require('./seeds/usuarios.seed')(prisma)
  // futuramente:
  // await require('./seeds/questionarios.seed')(prisma)

  console.log('✅ Seeds finalizadas')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
