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
  // Cria o endereço no banco local e retorna o objeto persistido
  const db = await import('../db')
  const id = await db.criarEnderecoLocal(payload)
  return { id, ...payload }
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
  // Atualiza o endereço no banco local
  const db = await import('../db')
  await db.saveEnderecoLocal({ id, ...payload })
  return { id, ...payload }
}
