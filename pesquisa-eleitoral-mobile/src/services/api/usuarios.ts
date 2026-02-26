import { request } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function listarEntrevistados() {
  // Sempre usar apenas o banco local
  return await dbService.listarUsuariosLocal()
}

export async function verificarEmailExistente(email: string): Promise<{ existe: boolean; usuario?: any }> {
  // Sempre verificar apenas no banco local
  const usuarios = await dbService.listarUsuariosLocal()
  const usuario = usuarios.find(u => u.email && u.email.toLowerCase() === email.toLowerCase())
  return usuario ? { existe: true, usuario } : { existe: false }
}

export async function criarEntrevistado(payload: {
  nome: string
  email: string
  cpf?: string | null
  telefone?: string | null
  idade?: number | null
  enderecoId?: number | null
}) {
  // Sempre criar apenas no banco local
  const userId = await dbService.criarUsuarioLocal(payload)
  return {
    usuario: {
      id: userId as number,
      nome: payload.nome,
      cpf: payload.cpf || undefined,
      email: payload.email || '',
      telefone: payload.telefone || undefined,
      idade: payload.idade || undefined,
      enderecoId: payload.enderecoId || undefined,
      perfil: 'entrevistado',
    },
    senhaTemporaria: 'offline',
  }
}


// Atualização de usuário apenas localmente (stub/offline)
export async function atualizarEntrevistado(id: number, payload: {
  nome?: string
  cpf?: string | null
  telefone?: string | null
  idade?: number | null
  enderecoId?: number | null
}) {
  // TODO: implementar atualização local se necessário
  // Por enquanto, não faz nada (offline)
  return { id, ...payload }
}

// Busca de usuário apenas localmente (stub/offline)
export async function obterUsuario(id: number) {
  // TODO: implementar busca local se necessário
  // Por enquanto, retorna null/offline
  return null
}
