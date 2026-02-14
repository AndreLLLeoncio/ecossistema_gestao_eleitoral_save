import { useEffect, useState } from 'react'
import NetInfo from '@react-native-community/netinfo'
import * as db from './db'

let isOnline = true

export async function checkIsOnline(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch()
    isOnline = state.isConnected ?? false
    console.log(`📡 Status de conexão: ${isOnline ? '🟢 Online' : '🔴 Offline'}`, {
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
      type: state.type,
      details: state.details
    })
    return isOnline
  } catch (error) {
    console.error('❌ Erro ao verificar conexão:', error)
    return isOnline
  }
}

export function getIsOnline(): boolean {
  return isOnline
}

export function useIsOnline() {
  const [online, setOnline] = useState(isOnline)

  useEffect(() => {
    console.log('📡 Iniciando listener de conectividade')
    
    // Verifica conexão inicial
    checkIsOnline().then(status => {
      setOnline(status)
      console.log('📡 Status inicial:', status ? 'Online' : 'Offline')
    })
    
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? false
      isOnline = connected
      setOnline(connected)
      console.log(`📡 Conexão mudou: ${connected ? '🟢 Online' : '🔴 Offline'}`, state)
    })

    return unsubscribe
  }, [])

  return online
}

export async function sincronizarDados(requestFn: (path: string, options?: RequestInit) => Promise<any>) {
  console.log('\n')
  console.log('▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓')
  console.log('🔄 sincronizarDados() INICIADA')
  console.log('▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓')
  
  try {
    console.log('📦 Buscando dados pendentes do SQLite...')
    const { usuarios, entrevistas, respostas } = await db.obterDadosPendentes()
    console.log(`📊 Dados pendentes encontrados:`)
    console.log(`   👤 Usuários: ${usuarios.length}`)
    console.log(`   📋 Entrevistas: ${entrevistas.length}`)
    console.log(`   💬 Respostas: ${respostas.length}`)

    let sincronizados = 0
    let erros = 0

    // Sincronizar usuários criados offline
    console.log('\n👤 Sincronizando usuários...')
    for (const usuario of usuarios) {
      try {
        await requestFn('/usuarios/entrevistados', {
          method: 'POST',
          body: JSON.stringify({
            nome: usuario.nome,
            email: usuario.email,
            telefone: usuario.telefone,
            idade: usuario.idade,
            endereco: usuario.endereco,
          }),
        })
        await db.marcarComoSincronizado('usuarios', usuario.id)
        console.log(`  ✅ Usuário ${usuario.id} sincronizado`)
        sincronizados++
      } catch (error) {
        console.error(`  ❌ Erro ao sincronizar usuário ${usuario.id}:`, error)
        erros++
      }
    }

    // Sincronizar entrevistas finalizadas offline
    console.log('\n📋 Sincronizando entrevistas...')
    for (const entrevista of entrevistas) {
      try {
        // Se a entrevista foi criada offline, tentar criar no servidor
        if (!entrevista.id || entrevista.id < 0) {
          const result = await requestFn('/entrevistas', {
            method: 'POST',
            body: JSON.stringify({
              questionarioId: entrevista.questionarioId,
              usuarioId: entrevista.usuarioId,
              pesquisadorId: entrevista.pesquisadorId,
              latitude: entrevista.latitude,
              longitude: entrevista.longitude,
            }),
          })
          // TODO: Atualizar ID local com o ID do servidor
          console.log(`  ✅ Entrevista criada no servidor com ID ${result.id}`)
        }

        if (entrevista.finalizada) {
          try {
            await requestFn(`/entrevistas/${entrevista.id}/finalizar`, {
              method: 'POST',
            })
            console.log(`  ✅ Entrevista ${entrevista.id} finalizada no servidor`)
          } catch (error: any) {
            console.log(`  🔍 Erro ao finalizar:`, {
              message: error.message,
              tipo: typeof error.message,
              includesTest: error.message?.includes('já foi finalizada'),
              errorCompleto: error
            })
            
            // Se já foi finalizada, considerar como sucesso
            if (error.message?.includes('já foi finalizada') || error.message?.includes('Entrevista já foi finalizada')) {
              console.log(`  ⚠️ Entrevista ${entrevista.id} já estava finalizada no servidor`)
            } else {
              throw error // Re-lança outros erros
            }
          }
        }

        await db.marcarComoSincronizado('entrevistas', entrevista.id)
        sincronizados++
      } catch (error) {
        console.error(`  ❌ Erro ao sincronizar entrevista ${entrevista.id}:`, error)
        erros++
      }
    }

    // Sincronizar respostas
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('💬 SINCRONIZANDO RESPOSTAS')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    for (const resposta of respostas) {
      console.log(`\n  📤 Sincronizando resposta ${resposta.id}`)
      console.log(`     Entrevista: ${resposta.entrevistaId}`)
      console.log(`     Questão: ${resposta.questaoId}`)
      try {
        console.log(`  🌐 Enviando POST /entrevistas/${resposta.entrevistaId}/responder`)
        await requestFn(`/entrevistas/${resposta.entrevistaId}/responder`, {
          method: 'POST',
          body: JSON.stringify({
            questaoId: resposta.questaoId,
            opcaoTexto: resposta.opcaoTexto,
            justificativa: resposta.justificativa,
          }),
        })
        console.log(`  ✅ Requisição bem-sucedida!`)
        await db.marcarComoSincronizado('respostas', resposta.id)
        console.log(`  ✅ Resposta ${resposta.id} sincronizada`)
        sincronizados++
      } catch (error: any) {
        console.log(`  🔍 Erro capturado:`, {
          message: error.message,
          tipo: typeof error.message,
          includesTest: error.message?.includes('já foi finalizada'),
          errorCompleto: error
        })
        
        // Se entrevista já foi finalizada, marcar resposta como sincronizada também
        if (error.message?.includes('já foi finalizada') || error.message?.includes('Entrevista já foi finalizada')) {
          console.log(`  ⚠️ Resposta ${resposta.id} - entrevista já finalizada, marcando como sincronizada`)
          await db.marcarComoSincronizado('respostas', resposta.id)
          sincronizados++
        } else {
          console.error(`  ❌ Erro ao sincronizar resposta ${resposta.id}:`, error)
          erros++
        }
      }
    }

    console.log('\n==========================================')
    console.log(`✅ Sincronização concluída: ${sincronizados} OK, ${erros} erros`)
    console.log('==========================================\n')
  } catch (error) {
    console.error('\n❌ ERRO GERAL na sincronização:', error)
    throw error
  }
}
