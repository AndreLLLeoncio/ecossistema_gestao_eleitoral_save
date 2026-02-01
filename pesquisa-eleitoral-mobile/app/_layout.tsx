import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import 'react-native-reanimated'

import { useColorScheme } from '../src/hooks/useColorScheme'
import * as dbService from '../src/services/db'
import { useIsOnline, checkIsOnline } from '../src/services/sync'
import { sincronizar } from '../src/services/api'

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const isOnline = useIsOnline()
  const [dbReady, setDbReady] = useState(false)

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
        
        // Se online, tentar sincronizar
        if (isOnline) {
          console.log('📡 Aplicativo online, tentando sincronizar...')
          sincronizar().catch(console.error)
        }
      })
      .catch((err) => {
        console.error('\n❌ ======================================')
        console.error('❌ ERRO AO INICIALIZAR BANCO:')
        console.error(err)
        console.error('❌ ======================================\n')
        setDbReady(true) // Mesmo com erro, deixar o app tentar continuar
      })
  }, [])

  if (!dbReady) {
    return null // Aguarda banco estar pronto
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="cidadao" options={{ title: 'Selecionar cidadão' }} />
        <Stack.Screen name="questionario" options={{ title: 'Selecionar questionário' }} />
        <Stack.Screen name="sincronizar" options={{ title: 'Sincronizar dados' }} />
        <Stack.Screen name="responder/[id]" options={{ title: 'Responder entrevista' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  )
}
