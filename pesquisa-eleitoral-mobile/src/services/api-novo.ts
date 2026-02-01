import { Platform } from 'react-native'
import * as dbService from './db'
import { checkIsOnline, getIsOnline } from './sync'

const fallbackApi = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000'
const API_URL = process.env.EXPO_PUBLIC_API_URL || fallbackApi

let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  const resp = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  const text = await resp.text()
  const data = text ? JSON.parse(text) : null

  if (!resp.ok) {
    const message = data?.message || data?.error || 'Erro inesperado'
    throw new Error(message)
  }

  return data as T
}

export type LoginResponse = {
  usuario: { id: number; nome: string; email: string; perfil: string }
  token: string
}

export async function loginApi(email: string, senha: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  })
}

export async function listarEntrevistados() {
  const online = getIsOnline()

  if (online) {
    try {
      const data = await request<any[]>('/usuarios/entrevistados', { method: 'GET' })
      // Salva no SQLite local
      for (const usuario of data) {
        await dbService.saveUsuarioLocal(usuario)
      }
      return data
    } catch (error) {
      console.log('Erro ao buscar usuários, usando local')
    }
  }

  return await dbService.listarUsuariosLocal()
}

export async function criarEntrevistado(payload: {
  nome: string
  email: string
  idade?: number | null
  endereco?: string | null
}) {
  const online = getIsOnline()

  if (online) {
    try {
      const response = await request<{
        usuario: { id: number; nome: string; email: string; idade?: number; endereco?: string; perfil: string }
        senhaTemporaria: string
      }>('/usuarios/entrevistados', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      await dbService.saveUsuarioLocal(response.usuario)
      return response
    } catch (error) {
      console.log('Erro ao criar usuário online, salvando offline')
    }
  }

  const userId = await dbService.criarUsuarioLocal(payload)
  return {
    usuario: {
      id: userId as number,
      nome: payload.nome,
      email: payload.email || '',
      perfil: 'entrevistado',
    },
    senhaTemporaria: 'offline',
  }
}

export async function listarQuestionarios() {
  const online = getIsOnline()

  if (online) {
    try {
      const qs = await request<any[]>('/questionarios', { method: 'GET' })
      await dbService.salvarQuestionariosLocal(qs)
      return qs
    } catch (error) {
      console.log('Erro ao buscar questionários, usando local')
    }
  }

  return await dbService.listarQuestionariosLocal()
}

export async function iniciarEntrevista(payload: {
  questionarioId: number
  usuarioId: number
  pesquisadorId: number
  latitude?: number
  longitude?: number
}) {
  const online = getIsOnline()

  if (online) {
    try {
      const response = await request<{ id: number }>('/entrevistas', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      // Salva localmente como 'synced' pois já foi pra servidor
      await dbService.criarEntrevistaLocal({
        ...payload,
        id: response.id,
        syncStatus: 'synced',
      })
      return response
    } catch (error) {
      console.log('Erro ao criar entrevista online, salvando offline')
    }
  }

  // OFFLINE: salva localmente como 'pending'
  const id = await dbService.criarEntrevistaLocal(payload)
  return { id: id as number }
}

export async function obterEntrevista(id: number) {
  const online = getIsOnline()

  if (online) {
    try {
      return await request<any>(`/entrevistas/${id}`, { method: 'GET' })
    } catch (error) {
      console.log('Erro ao buscar entrevista, usando local')
    }
  }

  return await dbService.obterEntrevistaLocal(id)
}

export async function responderQuestao(
  entrevistaId: number,
  questaoId: number,
  opcaoTexto?: string | null,
  justificativa?: string | null,
) {
  const online = getIsOnline()

  if (online) {
    try {
      await request(`/entrevistas/${entrevistaId}/responder`, {
        method: 'POST',
        body: JSON.stringify({ questaoId, opcaoTexto, justificativa }),
      })
      // Salva localmente como 'synced'
      await dbService.salvarRespostaLocal({
        questaoId,
        entrevistaId,
        opcaoTexto,
        justificativa,
        syncStatus: 'synced',
      })
      return
    } catch (error) {
      console.log('Erro ao responder online, salvando offline')
    }
  }

  // OFFLINE: salva como 'pending'
  await dbService.salvarRespostaLocal({
    questaoId,
    entrevistaId,
    opcaoTexto,
    justificativa,
    syncStatus: 'pending',
  })
}

export async function finalizarEntrevista(id: number) {
  const online = getIsOnline()

  if (online) {
    try {
      await request(`/entrevistas/${id}/finalizar`, { method: 'POST' })
      await dbService.marcarComoSincronizado('entrevistas', id)
      await dbService.marcarTodasRespostasComoSincronizadas(id)
      return
    } catch (error) {
      console.log('Erro ao finalizar online')
    }
  }

  // OFFLINE: finaliza localmente
  await dbService.finalizarEntrevistaLocal(id)
}

// SINCRONIZAR: envia todos os dados 'pending' como NOVOS registros
export async function sincronizar() {
  await checkIsOnline()
  if (!getIsOnline()) {
    throw new Error('Sem conexão com a internet')
  }

  const { usuarios, entrevistas, respostas } = await dbService.obterDadosPendentes()
  console.log(`\n📤 SINCRONIZANDO: ${usuarios.length} usuários, ${entrevistas.length} entrevistas, ${respostas.length} respostas`)

  // Enviar usuários
  for (const usuario of usuarios) {
    await request('/usuarios/entrevistados', {
      method: 'POST',
      body: JSON.stringify(usuario),
    })
    await dbService.marcarComoSincronizado('usuarios', usuario.id)
    console.log(`✅ Usuário ${usuario.id}`)
  }

  // Enviar entrevistas
  for (const entrevista of entrevistas) {
    await request('/entrevistas', {
      method: 'POST',
      body: JSON.stringify(entrevista),
    })
    await dbService.marcarComoSincronizado('entrevistas', entrevista.id)
    console.log(`✅ Entrevista ${entrevista.id}`)
  }

  // Enviar respostas
  for (const resposta of respostas) {
    await request(`/entrevistas/${resposta.entrevistaId}/responder`, {
      method: 'POST',
      body: JSON.stringify({
        questaoId: resposta.questaoId,
        opcaoTexto: resposta.opcaoTexto,
        justificativa: resposta.justificativa,
      }),
    })
    await dbService.marcarComoSincronizado('respostas', resposta.id)
    console.log(`✅ Resposta ${resposta.id}`)
  }

  console.log('✅ SINCRONIZAÇÃO CONCLUÍDA!\n')
}
