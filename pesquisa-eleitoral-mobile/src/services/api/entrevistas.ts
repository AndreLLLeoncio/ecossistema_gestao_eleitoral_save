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
  const online = getIsOnline()
  console.log(`Iniciar entrevista (Q${payload.questionarioId}, U${payload.usuarioId}) - Online: ${online}`)

  const dataInicio = getLocalISOString()

  if (online) {
    try {
      console.log('Tentando criar no servidor...')
      const response = await request<{ id: number }>('/entrevistas', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          dataInicio,
        }),
      })
      await dbService.criarEntrevistaLocal({
        ...payload,
        id: response.id,
        dataInicio,
        syncStatus: 'synced',
      })
      console.log(`Entrevista criada no servidor com ID ${response.id}`)
      return response
    } catch (error) {
      console.log(`Erro ao criar no servidor, salvando offline`, error)
    }
  }

  console.log('Salvando entrevista localmente')
  const entrevistaId = await dbService.criarEntrevistaLocal({
    ...payload,
    dataInicio,
  })
  return { id: entrevistaId as number }
}

export async function obterEntrevista(id: number) {
  const online = getIsOnline()
  console.log(`Obter entrevista ${id} - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando buscar do servidor...')
      return await request<any>(`/entrevistas/${id}`, { method: 'GET' })
    } catch (error) {
      console.log('Erro ao buscar do servidor, usando local')
    }
  }

  console.log('Usando dados locais')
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

  if (online) {
    try {
      console.log('Tentando buscar do servidor...')
      const params = new URLSearchParams()
      if (filtros?.pesquisadorId) params.append('pesquisadorId', String(filtros.pesquisadorId))
      if (filtros?.usuarioId) params.append('usuarioId', String(filtros.usuarioId))
      if (filtros?.questionarioId) params.append('questionarioId', String(filtros.questionarioId))
      if (filtros?.finalizada !== undefined) params.append('finalizada', String(filtros.finalizada))
      if (filtros?.dataInicio) params.append('dataInicio', filtros.dataInicio)
      if (filtros?.dataFim) params.append('dataFim', filtros.dataFim)
      
      const queryString = params.toString() ? `?${params.toString()}` : ''
      return await request<any[]>(`/entrevistas${queryString}`, { method: 'GET' })
    } catch (error) {
      console.log('Erro ao buscar do servidor, usando local')
    }
  }

  console.log('Modo offline - buscando do banco local')
  return await dbService.listarEntrevistasLocais(filtros)
}

export async function finalizarEntrevista(id: number) {
  const online = getIsOnline()

  const dataFim = getLocalISOString()

  await dbService.finalizarEntrevistaLocal(id, dataFim)

  if (!online) {
    console.log('Offline - entrevista finalizada localmente e será sincronizada depois')
    return
  }

  try {
    console.log('Online - tentando finalizar no servidor...')
    await request(`/entrevistas/${id}/finalizar`, { 
      method: 'POST',
      body: JSON.stringify({ dataFim }),
    })
    await dbService.marcarComoSincronizado('entrevistas', id)
    await dbService.marcarTodasRespostasComoSincronizadas(id)
    console.log('Entrevista finalizada no servidor e marcada como synced')
  } catch (error) {
    console.log('Erro ao finalizar no servidor, ficará pending para sincronizar depois')
  }
}
