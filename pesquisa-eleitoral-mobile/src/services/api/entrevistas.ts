import { request } from './config'
import { getLocalISOString } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function iniciarEntrevista(payload: {
  questionarioId: number
  usuarioId: number
  pesquisadorId: number
  latitude?: number
  longitude?: number
}) {
  // Sempre criar apenas no banco local
  const dataInicio = getLocalISOString()
  const entrevistaId = await dbService.criarEntrevistaLocal({
    ...payload,
    dataInicio,
  })
  return { id: entrevistaId as number }
}

export async function obterEntrevista(id: number) {
  // Sempre buscar apenas localmente
  return await dbService.obterEntrevistaLocal(id)
}

export async function listarEntrevistas(filtros?: {
  pesquisadorId?: number
  usuarioId?: number
  questionarioId?: number
  finalizada?: boolean
  dataInicio?: string
  dataFim?: string
}) {
  const online = getIsOnline()
  console.log(`Listar entrevistas - Online: ${online}`)

  // Sempre buscar apenas localmente
  return await dbService.listarEntrevistasLocais(filtros)
}

export async function finalizarEntrevista(id: number) {
  const online = getIsOnline()

  const dataFim = getLocalISOString()

  await dbService.finalizarEntrevistaLocal(id, dataFim)

  // Sempre finalizar apenas localmente
  return
}
