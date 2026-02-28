import AsyncStorage from '@react-native-async-storage/async-storage'

export type SessionUser = {
  id: number
  nome: string
  email: string
  perfil: string
  cpf?: string
  telefone?: string
  profileImage?: string  // adicione isso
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
}

let currentSession: { user: SessionUser; token: string } | null = null

export async function setSession(user: SessionUser, token: string) {
  const profileImage = user.profileImage || currentSession?.user?.profileImage
  const userComImagem = { ...user, profileImage }
  
  currentSession = { user: userComImagem, token }
  try {
    console.log('Salvando sessão:', { user: userComImagem, token })
    await AsyncStorage.setItem('session', JSON.stringify({ user: userComImagem, token }))
    console.log('Sessão salva com sucesso!')
  } catch (e) {
    console.log('Erro ao salvar sessão:', e)
  }
}

export async function getSession() {
  if (currentSession) {
    console.log('getSession: usando sessão em memória', currentSession)
    return currentSession
  }
  try {
    const sessionStr = await AsyncStorage.getItem('session')
    console.log('getSession: valor lido do AsyncStorage', sessionStr)
    if (sessionStr) {
      const session = JSON.parse(sessionStr)
      currentSession = session
      return session
    }
  } catch (e) {
    console.log('Erro ao recuperar sessão:', e)
  }
  return null
}

export async function clearSession() {
  currentSession = null
  try {
    await AsyncStorage.removeItem('session')
  } catch (e) {
    console.log('Erro ao limpar sessão:', e)
  }
}
