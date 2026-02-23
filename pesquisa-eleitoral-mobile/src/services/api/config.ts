import { Platform } from 'react-native'

export function getLocalISOString(): string {
  const date = new Date()
  const offset = -date.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const pad = (num: number) => String(Math.abs(num)).padStart(2, '0')
  
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())
  const seconds = pad(date.getSeconds())
  const ms = String(date.getMilliseconds()).padStart(3, '0')
  
  const offsetHours = pad(Math.floor(Math.abs(offset) / 60))
  const offsetMinutes = pad(Math.abs(offset) % 60)
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${ms}${sign}${offsetHours}:${offsetMinutes}`
}

const fallbackApi = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000'
export const API_URL = process.env.EXPO_PUBLIC_API_URL || fallbackApi

let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
  console.log('Token de auth atualizado')
}

export function getAuthToken() {
  return authToken
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  try {
    const resp = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })

    const text = await resp.text()
    const data = text ? JSON.parse(text) : null

    if (!resp.ok) {
      const message = data?.message || data?.error || 'Erro inesperado na API'
      console.log(`  Erro na API - Status: ${resp.status}, Message: "${message}"`)
      throw new Error(message)
    }

    return data as T
  } catch (error: any) {
    if (error.message?.includes('já foi finalizada')) {
      console.log(`  Aviso: ${error.message}`)
    } else {
      console.error(`Erro na requisição ${path}:`, error)
    }
    throw error
  }
}
