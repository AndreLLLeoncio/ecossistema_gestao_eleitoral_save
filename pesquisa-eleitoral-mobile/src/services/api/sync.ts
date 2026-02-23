import { request } from './config'
import * as dbService from '../db'
import { checkIsOnline, getIsOnline } from '../sync'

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
  const entrevistasParaFinalizar: Array<{ id: number; dataFim: string }> = []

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
        
        mapearEntrevistasLocaisParaServidor.set(entrevista.id, novoIdServidor)
        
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

  if (respostas.length > 0) {
    console.log('\nCRIANDO RESPOSTAS NO SERVIDOR...')
    console.log(`   Total de respostas para sincronizar: ${respostas.length}`)
    
    for (const resposta of respostas) {
      try {
        console.log(`\n   Resposta ${resposta.id}:`)
        console.log(`     - questaoId: ${resposta.questaoId}`)
        console.log(`     - entrevistaId local: ${resposta.entrevistaId}`)
        console.log(`     - syncStatus: ${resposta.syncStatus}`)
        
        let entrevistaServerId = mapearEntrevistasLocaisParaServidor.get(resposta.entrevistaId)
        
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
