import * as dbService from '../db'

export type LoginResponse = {
  usuario: { id: number; nome: string; email: string; perfil: string }
  token: string
}

// Login local para testes offline
export async function loginApiLocal(email: string, senha: string): Promise<LoginResponse> {
  // Busca usuário localmente
  const usuarios = await dbService.listarUsuariosLocal()
  const usuario = usuarios.find(u => u.email === email)
  if (!usuario) {
    throw new Error('Usuário não encontrado no modo offline')
  }
  // Valida senha (apenas admin@email.com e 123456)
  if (usuario.email === 'admin@email.com' && senha !== '123456') {
    throw new Error('Senha incorreta para admin@email.com')
  }
  return {
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email ?? '',
      perfil: 'offline',
    },
    token: 'offline-token',
  }
}
