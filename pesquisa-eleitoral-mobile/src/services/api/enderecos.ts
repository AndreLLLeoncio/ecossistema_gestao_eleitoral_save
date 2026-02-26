import { request } from './config'
import { getIsOnline } from '../sync'

// Criação de endereço apenas localmente (stub/offline)
export async function criarEndereco(payload: {
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cidade?: string | null
  uf?: string | null
  cep?: string | null
}) {
  // TODO: implementar criação local se necessário
  // Por enquanto, retorna um id fake
  return { id: Math.floor(Math.random() * 100000), ...payload }
}

// Atualização de endereço apenas localmente (stub/offline)
export async function atualizarEndereco(id: number, payload: {
  logradouro?: string | null
  numero?: string | null
  complemento?: string | null
  bairro?: string | null
  cidade?: string | null
  uf?: string | null
  cep?: string | null
}) {
  // TODO: implementar atualização local se necessário
  // Por enquanto, não faz nada (offline)
  return { id, ...payload }
}
