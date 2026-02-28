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
  const db = await import('../db')
  const id = await db.criarEnderecoLocal(payload)
  return { id, ...payload }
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
  const db = await import('../db')
  await db.saveEnderecoLocal({ id, ...payload })
  return { id, ...payload }
}
