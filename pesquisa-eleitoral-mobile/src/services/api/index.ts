export { setAuthToken, getAuthToken } from './config'

// Banco de dados
import * as dbService from '../db'
export async function setDatabaseReady() {
  dbService.setDatabaseReady()
  console.log('API marcou banco como pronto')
}
export function isDatabaseReady() {
  return dbService.isDatabaseReady()
}
export async function resetarBancoDados() {
  await dbService.resetarBancoDados()
}

// Auth
export { loginApi } from './auth'
export type { LoginResponse } from './auth'

// Usuários
export {
  listarEntrevistados,
  verificarEmailExistente,
  criarEntrevistado,
  atualizarEntrevistado,
  obterUsuario,
} from './usuarios'

// Endereços
export { criarEndereco, atualizarEndereco } from './enderecos'

// Questionários
export { listarQuestionarios } from './questionarios'

// Entrevistas
export {
  iniciarEntrevista,
  obterEntrevista,
  listarEntrevistas,
  finalizarEntrevista,
} from './entrevistas'

// Respostas
export { responderQuestao } from './respostas'

// Sincronização
export { sincronizar } from './sync'
