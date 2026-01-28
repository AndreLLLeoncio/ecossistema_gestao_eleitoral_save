import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import 'react-native-reanimated'

import { useColorScheme } from '../src/hooks/useColorScheme'

export default function RootLayout() {
  const colorScheme = useColorScheme()

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="cidadao" options={{ title: 'Selecionar cidadão' }} />
        <Stack.Screen name="questionario" options={{ title: 'Selecionar questionário' }} />
        <Stack.Screen name="responder/[id]" options={{ title: 'Responder entrevista' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  )
}
