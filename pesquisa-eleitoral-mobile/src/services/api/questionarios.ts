import { request } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function listarQuestionarios() {
  const online = getIsOnline()
  console.log(`Listar questionários - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando buscar do servidor...')
      const qsOnline = await request<any[]>('/questionarios', { method: 'GET' })
      await dbService.salvarQuestionariosLocal(qsOnline)
      console.log(`${qsOnline.length} questionários buscados do servidor`)
      return qsOnline
    } catch (error) {
      console.log('Erro ao buscar do servidor, usando local')
    }
  }

  console.log('Usando dados locais')
  return await dbService.listarQuestionariosLocal()
}
