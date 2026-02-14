import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef, useState } from 'react'
import 'react-native-reanimated'

import { useColorScheme } from '../src/hooks/useColorScheme'
import * as dbService from '../src/services/db'
import { useIsOnline, checkIsOnline } from '../src/services/sync'
import { sincronizar } from '../src/services/api'

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const isOnline = useIsOnline()
  const [dbReady, setDbReady] = useState(false)
  const autoSyncIniciado = useRef(false)
  const autoSyncEmAndamento = useRef(false)

  useEffect(() => {
    console.log('\n✨ ========================================')
    console.log('✨ APP INICIANDO - Configurando banco de dados')
    console.log('✨ ========================================\n')
    
    // Verificar conexão logo de início
    checkIsOnline().then((online) => {
      console.log(`📡 Status inicial de conexão: ${online ? '🟢 Online' : '🔴 Offline'}`)
    })

    // Inicializar banco de dados
    dbService.initializeDatabase()
      .then(() => {
        console.log('🎉 BANCO DE DADOS PRONTO PARA USO!\n')
        setDbReady(true)
        
      })
      .catch((err) => {
        console.error('\n❌ ======================================')
        console.error('❌ ERRO AO INICIALIZAR BANCO:')
        console.error(err)
        console.error('❌ ======================================\n')
        setDbReady(true) // Mesmo com erro, deixar o app tentar continuar
      })
  }, [])

  useEffect(() => {
    if (!dbReady) {
      return
    }

    if (!isOnline) {
      autoSyncIniciado.current = false
      return
    }

    if (autoSyncEmAndamento.current || autoSyncIniciado.current) {
      return
    }

    autoSyncIniciado.current = true
    autoSyncEmAndamento.current = true

    dbService.obterDadosPendentes()
      .then(({ usuarios, entrevistas, respostas }) => {
        const totalPendentes = usuarios.length + entrevistas.length + respostas.length
        if (totalPendentes === 0) {
          return
        }

        console.log('📡 Online com pendencias, iniciando sincronizacao automatica...')
        return sincronizar()
      })
      .catch((error) => {
        console.error('❌ Erro na sincronizacao automatica:', error)
      })
      .finally(() => {
        autoSyncEmAndamento.current = false
      })
  }, [dbReady, isOnline])

  if (!dbReady) {
    return null // Aguarda banco estar pronto
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="mapa" options={{ headerShown: false }} />
        <Stack.Screen name="historico" options={{ headerShown: false }} />
        <Stack.Screen name="perfil" options={{ headerShown: false }} />
        <Stack.Screen name="cidadao" options={{ headerShown: false }} />
        <Stack.Screen name="questionario" options={{ headerShown: false }} />
        <Stack.Screen name="sincronizar" options={{ headerShown: false }} />
        <Stack.Screen name="responder/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="concluido" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  )
}
