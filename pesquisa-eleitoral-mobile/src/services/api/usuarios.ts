import { request } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function listarEntrevistados() {
  const online = getIsOnline()
  console.log(`Listar entrevistados - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando buscar do servidor...')
      const data = await request<any[]>('/usuarios/entrevistados', { method: 'GET' })
      for (const usuario of data) {
        await dbService.saveUsuarioLocal(usuario)
      }
      console.log(`${data.length} entrevistados buscados do servidor`)
      return data
    } catch (error) {
      console.log('Erro ao buscar do servidor, usando local')
    }
  }

  console.log('Usando dados locais')
  return await dbService.listarUsuariosLocal()
}

export async function verificarEmailExistente(email: string): Promise<{ existe: boolean; usuario?: any }> {
  const online = getIsOnline()
  
  if (!online) {
    return { existe: false }
  }

  try {
    const encodedEmail = encodeURIComponent(email)
    const response = await request<{ existe: boolean; usuario?: any }>(
      `/usuarios/entrevistados/verificar-email/${encodedEmail}`,
      { method: 'GET' }
    )
    return response
  } catch (error) {
    console.log('Erro ao verificar email:', error)
    return { existe: false }
  }
}

export async function criarEntrevistado(payload: {
  nome: string
  email: string
  cpf?: string | null
  telefone?: string | null
  idade?: number | null
  enderecoId?: number | null
}) {
  const online = getIsOnline()
  console.log(`Criar entrevistado "${payload.nome}" - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando criar no servidor...')
      const response = await request<{
        usuario: { id: number; nome: string; cpf?: string; email: string; telefone?: string; idade?: number; enderecoId?: number; perfil: string }
        senhaTemporaria: string
      }>('/usuarios/entrevistados', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      await dbService.saveUsuarioLocal(response.usuario)
      console.log(`Entrevistado criado no servidor com ID ${response.usuario.id}`)
      return response
    } catch (error) {
      console.log(`Erro ao criar no servidor, salvando offline`, error)
    }
  }

  console.log('Salvando entrevistado localmente')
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

export async function atualizarEntrevistado(id: number, payload: {
  nome?: string
  cpf?: string | null
  telefone?: string | null
  idade?: number | null
  enderecoId?: number | null
}) {
  const online = getIsOnline()
  console.log(`Atualizar usuário ${id} - Online: ${online}`)

  if (!online) {
    throw new Error('Atualização requer conexão com a internet')
  }

  try {
    console.log('Tentando atualizar no servidor...')
    const response = await request<{
      id: number
      nome: string
      cpf?: string
      email: string
      telefone?: string
      idade?: number
      enderecoId?: number
      endereco?: any
      perfil: string
    }>(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
    console.log(`Usuário ${id} atualizado no servidor`)
    return response
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error)
    throw error
  }
}

export async function obterUsuario(id: number) {
  const online = getIsOnline()
  console.log(`Obter usuário ${id} - Online: ${online}`)

  if (!online) {
    throw new Error('Consulta de usuário requer conexão com a internet')
  }

  try {
    console.log('Tentando buscar usuário do servidor...')
    const response = await request<{
      id: number
      nome: string
      cpf?: string
      email: string
      telefone?: string
      idade?: number
      enderecoId?: number
      endereco?: {
        id: number
        logradouro?: string
        numero?: string
        complemento?: string
        bairro?: string
        cidade?: string
        uf?: string
        cep?: string
      }
      perfil: string
    }>(`/usuarios/${id}`, {
      method: 'GET',
    })
    console.log(`Usuário ${id} obtido do servidor`)
    return response
  } catch (error) {
    console.error('Erro ao obter usuário:', error)
    throw error
  }
}
