import * as db from '../services/db'

export async function popularDadosTeste() {
  await db.initializeDatabase()

  const usuario = {
    nome: 'Administrador',
    email: 'admin@email.com',
    telefone: '11999999999',
    idade: 30,
    perfilId: 3,
  }
  const usuariosExistentes = await db.listarUsuariosLocal()
  const jaExiste = usuariosExistentes.some(u => u.email === usuario.email)
  if (!jaExiste) {
    await db.criarUsuarioLocal(usuario)
  }

  const questionario = {
    id: 1,
    titulo: 'Questionário Offline',
    ativo: true,
    criadoEm: new Date().toISOString(),
    questoes: [
      {
        id: 1,
        questionarioId: 1,
        enunciado: 'Qual sua cor favorita?',
        justificativa: '',
        opcoes: [
          { texto: 'Azul' },
          { texto: 'Verde' },
          { texto: 'Vermelho' },
        ],
      },
    ],
  }
  await db.salvarQuestionariosLocal([questionario])
}
