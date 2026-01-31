import { Platform } from 'react-native'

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
    const message = data?.message || data?.error || 'Erro inesperado na API'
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
  return request<
    Array<{
      id: number
      nome: string
      email: string
      idade?: number
      endereco?: string
      perfilId: number
    }>
  >('/usuarios/entrevistados', { method: 'GET' })
}

export async function criarEntrevistado(payload: {
  nome: string
  email: string
  idade?: number | null
  endereco?: string | null
}) {
  return request<{
    usuario: {
      id: number
      nome: string
      email: string
      idade?: number
      endereco?: string
      perfil: string
    }
    senhaTemporaria: string
  }>('/usuarios/entrevistados', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function listarQuestionarios() {
  return request<
    Array<{
      id: number
      titulo: string
      ativo: boolean
    }>
  >('/questionarios', { method: 'GET' })
}

export async function iniciarEntrevista(payload: {
  questionarioId: number
  usuarioId: number
  pesquisadorId: number
  latitude?: number
  longitude?: number
}) {
  return request<{ id: number }>('/entrevistas', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function obterEntrevista(id: number) {
  return request<{
    id: number
    questionario: {
      id: number
      titulo: string
      questoes: Array<{
        id: number
        enunciado: string
        justificativa?: string
        opcoes: Array<{ texto: string }>
      }>
    }
  }>(`/entrevistas/${id}`, { method: 'GET' })
}

export async function responderQuestao(
  entrevistaId: number,
  questaoId: number,
  opcaoTexto?: string | null,
  justificativa?: string | null,
) {
  return request(`/entrevistas/${entrevistaId}/responder`, {
    method: 'POST',
    body: JSON.stringify({ questaoId, opcaoTexto, justificativa }),
  })
}

export async function finalizarEntrevista(id: number) {
  return request(`/entrevistas/${id}/finalizar`, { method: 'POST' })
}
