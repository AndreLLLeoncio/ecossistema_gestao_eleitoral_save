import { request } from './config'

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
