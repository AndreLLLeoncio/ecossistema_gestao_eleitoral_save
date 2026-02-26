import { request } from './config'
import * as dbService from '../db'
import { getIsOnline } from '../sync'

export async function responderQuestao(
  entrevistaId: number,
  questaoId: number,
  opcaoTexto?: string | null,
  justificativa?: string | null,
) {
  // Sempre salvar apenas localmente
  await dbService.salvarRespostaLocal({
    questaoId,
    entrevistaId,
    opcaoTexto,
    justificativa,
    syncStatus: 'pending',
  })
  // Nenhuma tentativa de envio ao servidor
}
