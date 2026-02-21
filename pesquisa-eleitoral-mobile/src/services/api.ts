import { Platform } from 'react-native'
import * as dbService from './db'
import { checkIsOnline, getIsOnline, sincronizarDados } from './sync'

// Função auxiliar para obter data local no formato ISO com timezone
function getLocalISOString(): string {
  const date = new Date()
  const offset = -date.getTimezoneOffset()
  const sign = offset >= 0 ? '+' : '-'
  const pad = (num: number) => String(Math.abs(num)).padStart(2, '0')
  
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())
  const seconds = pad(date.getSeconds())
  const ms = String(date.getMilliseconds()).padStart(3, '0')
  
  const offsetHours = pad(Math.floor(Math.abs(offset) / 60))
  const offsetMinutes = pad(Math.abs(offset) % 60)
  
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${ms}${sign}${offsetHours}:${offsetMinutes}`
}

const fallbackApi = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000'
const API_URL = process.env.EXPO_PUBLIC_API_URL || fallbackApi

let authToken: string | null = null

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

export function setAuthToken(token: string | null) {
  authToken = token
  console.log('Token de auth atualizado')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  try {
    const resp = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    })

    const text = await resp.text()
    const data = text ? JSON.parse(text) : null

    if (!resp.ok) {
      const message = data?.message || data?.error || 'Erro inesperado na API'
      console.log(`  Erro na API - Status: ${resp.status}, Message: "${message}"`)
      throw new Error(message)
    }

    return data as T
  } catch (error: any) {
    // Se for entrevista finalizada, log com warning em vez de erro
    if (error.message?.includes('já foi finalizada')) {
      console.log(`  Aviso: ${error.message}`)
    } else {
      console.error(`Erro na requisição ${path}:`, error)
    }
    throw error
  }
}

export type LoginResponse = {
  usuario: { id: number; nome: string; email: string; perfil: string }
  token: string
}

export async function loginApi(email: string, senha: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  })
}

export async function listarEntrevistados() {
  const online = getIsOnline()
  console.log(`Listar entrevistados - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando buscar do servidor...')
      const data = await request<any[]>('/usuarios/entrevistados', { method: 'GET' })
      // Salvar no local para offline
      for (const usuario of data) {
        await dbService.saveUsuarioLocal(usuario)
      }
      console.log(`${data.length} entrevistados buscados do servidor`)
      return data
    } catch (error) {
      console.log('Erro ao buscar do servidor, usando local')
    }
  }

  console.log('Usando dados locais')
  return await dbService.listarUsuariosLocal()
}

export async function criarEntrevistado(payload: {
  nome: string
  email: string
  telefone?: string | null
  idade?: number | null
  endereco?: string | null
}) {
  const online = getIsOnline()
  console.log(`Criar entrevistado "${payload.nome}" - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando criar no servidor...')
      const response = await request<{
        usuario: { id: number; nome: string; email: string; telefone?: string; idade?: number; endereco?: string; perfil: string }
        senhaTemporaria: string
      }>('/usuarios/entrevistados', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      // Salvar no local também
      await dbService.saveUsuarioLocal(response.usuario)
      console.log(`Entrevistado criado no servidor com ID ${response.usuario.id}`)
      return response
    } catch (error) {
      console.log(`Erro ao criar no servidor, salvando offline`, error)
    }
  }

  // Offline ou erro no servidor - salvar localmente
  console.log('Salvando entrevistado localmente')
  const userId = await dbService.criarUsuarioLocal(payload)
  return {
    usuario: {
      id: userId as number,
      nome: payload.nome,
      email: payload.email || '',
      telefone: payload.telefone || undefined,
      idade: payload.idade || undefined,
      endereco: payload.endereco || undefined,
      perfil: 'entrevistado',
    },
    senhaTemporaria: 'offline',
  }
}

export async function listarQuestionarios() {
  const online = getIsOnline()
  console.log(`Listar questionários - Online: ${online}`)

  if (online) {
    try {
      console.log('Tentando buscar do servidor...')
      const qsOnline = await request<any[]>('/questionarios', { method: 'GET' })
      // Salvar no local para offline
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

export async function iniciarEntrevista(payload: {
  questionarioId: number
  usuarioId: number
  pesquisadorId: number
  latitude?: number
  longitude?: number
}) {
  const online = getIsOnline()
  console.log(`Iniciar entrevista (Q${payload.questionarioId}, U${payload.usuarioId}) - Online: ${online}`)

  // Usar horário local do dispositivo com timezone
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
      // Salvar no local também COM syncStatus='synced' pois já está no servidor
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

  // Offline ou erro - salvar localmente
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
  console.log(`📱 Listar entrevistas - Online: ${online}`)

  if (online) {
    try {
      console.log('🌐 Tentando buscar do servidor...')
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
      return []
    }
  }

  console.log('Modo offline - retornando vazio')
  return []
}

export async function responderQuestao(
  entrevistaId: number,
  questaoId: number,
  opcaoTexto?: string | null,
  justificativa?: string | null,
) {
  const online = getIsOnline()

  // SEMPRE salva localmente como PENDING e pega o ID da resposta
  const respostaId = await dbService.salvarRespostaLocal({
    questaoId,
    entrevistaId,
    opcaoTexto,
    justificativa,
    syncStatus: 'pending',
  })

  // Só tenta enviar se ONLINE
  if (!online) {
    console.log('Offline - resposta salva localmente e será sincronizada depois')
    return
  }

  // Se ONLINE: tenta enviar e marca como synced se sucesso
  try {
    console.log('Online - tentando enviar resposta...')
    await request(`/entrevistas/${entrevistaId}/responder`, {
      method: 'POST',
      body: JSON.stringify({ questaoId, opcaoTexto, justificativa }),
    })
    // Sucesso: marca como synced no local usando ID da resposta
    await dbService.marcarComoSincronizado('respostas', respostaId as number)
    console.log('Resposta enviada e marcada como synced')
  } catch (error) {
    // Erro ao enviar: fica como pending (vai sincronizar depois)
    console.log('Erro ao enviar resposta, ficará pending para sincronizar depois')
  }
}

export async function finalizarEntrevista(id: number) {
  const online = getIsOnline()

  // Usar horário local do dispositivo com timezone
  const dataFim = getLocalISOString()

  // SEMPRE marca como finalizada localmente PRIMEIRO como PENDING
  await dbService.finalizarEntrevistaLocal(id, dataFim)

  // Só tenta enviar se ONLINE
  if (!online) {
    console.log('Offline - entrevista finalizada localmente e será sincronizada depois')
    return
  }

  // Se ONLINE: tenta enviar e marca como synced se sucesso
  try {
    console.log('Online - tentando finalizar no servidor...')
    await request(`/entrevistas/${id}/finalizar`, { 
      method: 'POST',
      body: JSON.stringify({ dataFim }),
    })
    // Sucesso: marca como synced no local
    await dbService.marcarComoSincronizado('entrevistas', id)
    await dbService.marcarTodasRespostasComoSincronizadas(id)
    console.log('Entrevista finalizada no servidor e marcada como synced')
  } catch (error) {
    // Erro ao enviar: fica como pending (vai sincronizar depois)
    console.log('Erro ao finalizar no servidor, ficará pending para sincronizar depois')
  }
}

// Sincronização automática quando voltar online
export async function sincronizar() {
  console.log('\n\n═══════════════════════════════════════════════════════════')
  console.log('SINCRONIZAÇÃO: CRIANDO REGISTROS NOVOS NO SERVIDOR')
  console.log('═══════════════════════════════════════════════════════════\n')
  
  console.log('Verificando conexão...')
  await checkIsOnline()
  const online = getIsOnline()
  console.log('Status:', online ? 'ONLINE' : 'OFFLINE')
  
  if (!online) {
    throw new Error('Sem conexão com a internet')
  }

  console.log('\nObtendo dados pendentes...')
  const { usuarios, entrevistas, respostas } = await dbService.obterDadosPendentes()
  console.log(`Encontrados: ${usuarios.length} users, ${entrevistas.length} entrevistas, ${respostas.length} respostas`)

  // Se tem respostas mas nenhuma entrevista, precisa buscar as entrevistas dessas respostas
  let entrevistasParaEnviar = entrevistas
  if (respostas.length > 0 && entrevistas.length === 0) {
    console.log('Encontradas respostas sem entrevistas pending. Buscando entrevistas das respostas...')
    const idsUnicos = [...new Set(respostas.map(r => r.entrevistaId))]
    const entrevistasDosBancoLocal = await dbService.obterEntrevistasLocal(idsUnicos)
    entrevistasParaEnviar = entrevistasDosBancoLocal
    console.log(`   ${entrevistasParaEnviar.length} entrevistas encontradas`)
  }

  let enviados = 0
  let erros = 0
  const mapearEntrevistasLocaisParaServidor: Map<number, number> = new Map()
  const entrevistasParaFinalizar: Array<{ id: number; dataFim: string }> = [] // Guardar IDs e dataFim de entrevistas para finalizar depois

  // 1️⃣ CRIAR USUÁRIOS PRIMEIRO
  if (usuarios.length > 0) {
    console.log('\nCRIANDO USUÁRIOS NO SERVIDOR...')
    for (const usuario of usuarios) {
      try {
        console.log(`   Usuário local ${usuario.id} (${usuario.nome})`)
        const response: any = await request('/usuarios/entrevistados', {
          method: 'POST',
          body: JSON.stringify({
            nome: usuario.nome,
            email: usuario.email,
            idade: usuario.idade,
            endereco: usuario.endereco,
            perfilId: usuario.perfilId,
          }),
        })
        
        console.log(`   Criado no servidor com ID ${response.id}`)
        await dbService.marcarComoSincronizado('usuarios', usuario.id)
        enviados++
      } catch (error: any) {
        console.log(`   Erro: ${error.message}`)
        erros++
      }
    }
  }

  // 2️⃣ CRIAR ENTREVISTAS (SEM FINALIZAR AINDA)
  if (entrevistasParaEnviar.length > 0) {
    console.log('\nCRIANDO ENTREVISTAS NO SERVIDOR...')
    for (const entrevista of entrevistasParaEnviar) {
      try {
        console.log(`   Entrevista local ${entrevista.id}`)
        
        const response: any = await request('/entrevistas', {
          method: 'POST',
          body: JSON.stringify({
            questionarioId: entrevista.questionarioId,
            usuarioId: entrevista.usuarioId,
            pesquisadorId: entrevista.pesquisadorId,
            latitude: entrevista.latitude || -23.5505,
            longitude: entrevista.longitude || -46.6333,
            dataInicio: entrevista.dataInicio,
          }),
        })

        const novoIdServidor = response.id
        console.log(`   Criada no servidor com ID ${novoIdServidor}`)
        
        // Guardar mapeamento local → servidor para usar nas respostas
        mapearEntrevistasLocaisParaServidor.set(entrevista.id, novoIdServidor)
        
        // Se estava finalizada, guardar para finalizar DEPOIS (após enviar respostas)
        if (entrevista.finalizada) {
          console.log(`     ⏳ Marcada para finalizar depois (após enviar respostas)`)
          entrevistasParaFinalizar.push({ 
            id: novoIdServidor, 
            dataFim: entrevista.dataFim || new Date().toISOString(),
          })
        }
        
        await dbService.marcarComoSincronizado('entrevistas', entrevista.id)
        enviados++
      } catch (error: any) {
        console.log(`   Erro: ${error.message}`)
        erros++
      }
    }
  }

  // 3️⃣ CRIAR RESPOSTAS (USANDO IDs DO SERVIDOR)
  if (respostas.length > 0) {
    console.log('\nCRIANDO RESPOSTAS NO SERVIDOR...')
    console.log(`   Total de respostas para sincronizar: ${respostas.length}`)
    
    for (const resposta of respostas) {
      try {
        console.log(`\n   Resposta ${resposta.id}:`)
        console.log(`     - questaoId: ${resposta.questaoId}`)
        console.log(`     - entrevistaId local: ${resposta.entrevistaId}`)
        console.log(`     - syncStatus: ${resposta.syncStatus}`)
        
        // Buscar o ID do servidor para essa entrevista
        let entrevistaServerId = mapearEntrevistasLocaisParaServidor.get(resposta.entrevistaId)
        
        // Se não achou no mapa (entrevista foi criada online), usar o mesmo ID
        if (!entrevistaServerId) {
          console.log(`     Entrevista não no mapa, usando ID local como servidor: ${resposta.entrevistaId}`)
          entrevistaServerId = resposta.entrevistaId
        }
        
        console.log(`     - entrevistaId servidor: ${entrevistaServerId}`)
        console.log(`     → Enviando para /entrevistas/${entrevistaServerId}/responder`)
        
        const response = await request(`/entrevistas/${entrevistaServerId}/responder`, {
          method: 'POST',
          body: JSON.stringify({
            questaoId: resposta.questaoId,
            opcaoTexto: resposta.opcaoTexto,
            justificativa: resposta.justificativa,
          }),
        })
        
        console.log(`     Resposta enviada com sucesso`)
        await dbService.marcarComoSincronizado('respostas', resposta.id)
        console.log(`     Marcada como synced no banco local`)
        enviados++
      } catch (error: any) {
        // Se entrevista já foi finalizada, marcar como synced mesmo assim (não é erro)
        if (error.message?.includes('já foi finalizada')) {
          console.log(`     Entrevista foi finalizada (respondida no passado, marcando como synced)`)
          await dbService.marcarComoSincronizado('respostas', resposta.id)
          console.log(`     Marcada como synced no banco local`)
          enviados++
        } else {
          console.log(`     Erro: ${error.message}`)
          erros++
        }
      }
    }
  } else {
    console.log('\nNenhuma resposta para sincronizar')
  }

  // 4️⃣ FINALIZAR ENTREVISTAS (AGORA QUE RESPOSTAS JÁ FORAM ENVIADAS)
  if (entrevistasParaFinalizar.length > 0) {
    console.log('\nFINALIZANDO ENTREVISTAS NO SERVIDOR...')
    for (const entrevista of entrevistasParaFinalizar) {
      try {
        console.log(`   Entrevista ${entrevista.id}`)
        await request(`/entrevistas/${entrevista.id}/finalizar`, { 
          method: 'POST',
          body: JSON.stringify({ dataFim: entrevista.dataFim }),
        })
        console.log(`   Finalizada`)
        enviados++
      } catch (error: any) {
        console.log(`   Erro: ${error.message}`)
        erros++
      }
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════')
  console.log(`SINCRONIZAÇÃO CONCLUÍDA: ${enviados} novos registros, ${erros} erros`)
  console.log('═══════════════════════════════════════════════════════════\n')
}
