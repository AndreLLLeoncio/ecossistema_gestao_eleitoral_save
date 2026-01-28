export type SessionUser = {
  id: number
  nome: string
  email: string
  perfil: string
}

let currentSession: { user: SessionUser; token: string } | null = null

export function setSession(user: SessionUser, token: string) {
  currentSession = { user, token }
}

export function getSession() {
  return currentSession
}

export function clearSession() {
  currentSession = null
}
