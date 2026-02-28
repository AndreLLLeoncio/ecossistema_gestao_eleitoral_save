import { getSession } from '../src/stores/session';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef, useState } from 'react'
import 'react-native-reanimated'
import { useColorScheme } from '../src/hooks/useColorScheme'
import * as dbService from '../src/services/db'
import { useIsOnline, checkIsOnline } from '../src/services/sync'
import * as NavigationBar from 'expo-navigation-bar'


export default function RootLayout() {
  const colorScheme = useColorScheme()
  const isOnline = useIsOnline()
  const [dbReady, setDbReady] = useState(false)
  const autoSyncIniciado = useRef(false)
  const autoSyncEmAndamento = useRef(false)

  useEffect(() => {
    async function setupNavigationBar() {
      await NavigationBar.setVisibilityAsync('visible')
      await NavigationBar.setBackgroundColorAsync('#FFFFFF')
      await NavigationBar.setButtonStyleAsync('dark')
    }
    setupNavigationBar()
    console.log('\n========================================')
    console.log('APP INICIANDO - Configurando banco de dados')
    console.log('========================================\n')
    
    checkIsOnline().then((online) => {
      console.log(`Status inicial de conexão: ${online ? 'Online' : 'Offline'}`)
    })

    dbService.initializeDatabase()
      .then(async () => {
        console.log('BANCO DE DADOS PRONTO PARA USO!\n')
        // Restaurar sessão do AsyncStorage para a memória
        await getSession();
        setDbReady(true)
      })
      .catch((err) => {
        console.error('\n======================================')
        console.error('ERRO AO INICIALIZAR BANCO:')
        console.error(err)
        console.error('======================================\n')
        setDbReady(true)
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

    // Sincronização automática removida (não usa mais servidor)
  }, [dbReady, isOnline])

  if (!dbReady) {
    return null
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
      <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />
    </ThemeProvider>
  )
}
