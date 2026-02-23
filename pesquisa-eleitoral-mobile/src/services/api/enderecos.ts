import { request } from './config'
import { getIsOnline } from '../sync'

export async function criarEndereco(payload: {
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cidade?: string | null
  uf?: string | null
  cep?: string | null
}) {
  const online = getIsOnline()
  console.log(`Criar endereço - Online: ${online}`)

  if (!online) {
    throw new Error('Criação de endereço requer conexão com a internet')
  }

  try {
    console.log('Tentando criar endereço no servidor...')
    const response = await request<{
      id: number
      logradouro?: string
      numero?: string
      complemento?: string
      bairro?: string
      cidade?: string
      uf?: string
      cep?: string
    }>('/enderecos', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    console.log(`Endereço criado no servidor com ID ${response.id}`)
    return response
  } catch (error) {
    console.error('Erro ao criar endereço:', error)
    throw error
  }
}

export async function atualizarEndereco(id: number, payload: {
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cidade?: string | null
  uf?: string | null
  cep?: string | null
}) {
  const online = getIsOnline()
  console.log(`Atualizar endereço ${id} - Online: ${online}`)

  if (!online) {
    throw new Error('Atualização de endereço requer conexão com a internet')
  }

  try {
    console.log('Tentando atualizar endereço no servidor...')
    const response = await request<{
      id: number
      logradouro?: string
      numero?: string
      complemento?: string
      bairro?: string
      cidade?: string
      uf?: string
      cep?: string
    }>(`/enderecos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
    console.log(`Endereço ${id} atualizado no servidor`)
    return response
  } catch (error) {
    console.error('Erro ao atualizar endereço:', error)
    throw error
  }
}
