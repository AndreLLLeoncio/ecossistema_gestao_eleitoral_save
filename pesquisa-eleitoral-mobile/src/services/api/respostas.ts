import { request } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function responderQuestao(
  entrevistaId: number,
  questaoId: number,
  opcaoTexto?: string | null,
  justificativa?: string | null,
) {
  const online = getIsOnline()

  const respostaId = await dbService.salvarRespostaLocal({
    questaoId,
    entrevistaId,
    opcaoTexto,
    justificativa,
    syncStatus: 'pending',
  })

  if (!online) {
    console.log('Offline - resposta salva localmente e será sincronizada depois')
    return
  }

  try {
    console.log('Online - tentando enviar resposta...')
    await request(`/entrevistas/${entrevistaId}/responder`, {
      method: 'POST',
      body: JSON.stringify({ questaoId, opcaoTexto, justificativa }),
    })
    await dbService.marcarComoSincronizado('respostas', respostaId as number)
    console.log('Resposta enviada e marcada como synced')
  } catch (error) {
    console.log('Erro ao enviar resposta, ficará pending para sincronizar depois')
  }
}
