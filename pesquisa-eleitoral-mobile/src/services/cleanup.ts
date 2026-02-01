import * as db from './db'

/**
 * Limpa dados duplicados que já foram sincronizados
 * Útil quando há entrevistas/respostas que ficaram marcadas como pending mas já estão no servidor
 */
export async function limparDadosDuplicados() {
  const database = db.getDb()
  
  // Limpa entrevistas que estão marcadas como pending mas já existem no servidor
  // Isso pode acontecer quando a sincronização falha parcialmente
  console.log('🧹 Limpando dados duplicados...')
  
  // Por enquanto, não vamos fazer limpeza automática
  // Apenas marcar como sincronizado quando receber erro "já foi finalizada"
}
