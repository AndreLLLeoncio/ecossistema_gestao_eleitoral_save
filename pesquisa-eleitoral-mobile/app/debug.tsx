import { useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { ThemedText } from '../src/components/ThemedText'
import { ThemedView } from '../src/components/ThemedView'
import * as dbService from '../src/services/db'
import { getIsOnline } from '../src/services/sync'

export default function DebugScreen() {
  const [output, setOutput] = useState<string>('')

  const addLog = (text: string) => {
    console.log(text)
    setOutput(prev => prev + text + '\n')
  }

  const testCriarRespostaPending = async () => {
    try {
      addLog('🔧 Criando resposta PENDING (simulate offline)...')
      await dbService.salvarRespostaLocal({
        questaoId: 1,
        entrevistaId: 1,
        opcaoTexto: 'Teste offline',
        justificativa: 'Debug',
        syncStatus: 'pending',
      })
      addLog('✅ Resposta PENDING criada!')
    } catch (error) {
      addLog(`❌ Erro: ${error}`)
    }
  }

  const testVerPendentes = async () => {
    try {
      addLog('🔍 Verificando dados pendentes...')
      const dados = await dbService.obterDadosPendentes()
      addLog(`📊 Usuários: ${dados.usuarios.length}`)
      addLog(`📊 Entrevistas: ${dados.entrevistas.length}`)
      addLog(`📊 Respostas: ${dados.respostas.length}`)
      addLog('---')
      addLog(JSON.stringify(dados, null, 2))
    } catch (error) {
      addLog(`❌ Erro: ${error}`)
    }
  }

  const testLimpar = async () => {
    try {
      addLog('🗑️ Limpando dados de teste...')
      // Limpar respostas pending
      const db = dbService.getDb()
      await db.runAsync('DELETE FROM respostas WHERE syncStatus = ?', ['pending'])
      addLog('✅ Dados pendentes deletados!')
    } catch (error) {
      addLog(`❌ Erro: ${error}`)
    }
  }

  const testStatus = () => {
    const online = getIsOnline()
    addLog(`📡 Status online: ${online ? '🟢 ONLINE' : '🔴 OFFLINE'}`)
  }

  return (
    <ThemedView style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <ThemedText style={styles.title}>🔧 DEBUG TOOLS</ThemedText>

        <View style={styles.buttonGroup}>
          <Pressable style={styles.button} onPress={testStatus}>
            <ThemedText style={styles.buttonText}>Check Status</ThemedText>
          </Pressable>

          <Pressable style={styles.button} onPress={testCriarRespostaPending}>
            <ThemedText style={styles.buttonText}>Create Pending Response</ThemedText>
          </Pressable>

          <Pressable style={styles.button} onPress={testVerPendentes}>
            <ThemedText style={styles.buttonText}>View Pending Data</ThemedText>
          </Pressable>

          <Pressable style={[styles.button, styles.dangerButton]} onPress={testLimpar}>
            <ThemedText style={styles.buttonText}>Clear Test Data</ThemedText>
          </Pressable>

          <Pressable style={styles.buttonSecondary} onPress={() => router.back()}>
            <ThemedText style={styles.buttonSecondaryText}>Back</ThemedText>
          </Pressable>
        </View>

        <View style={styles.outputContainer}>
          <ThemedText style={styles.outputTitle}>Output:</ThemedText>
          <ThemedText style={styles.output}>{output || 'Output will appear here...'}</ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { flex: 1 },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  buttonGroup: { gap: 12, marginBottom: 20 },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: 'white', fontWeight: '600' },
  buttonSecondary: {
    borderWidth: 1,
    borderColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonSecondaryText: { color: '#007AFF', fontWeight: '600' },
  dangerButton: { backgroundColor: '#FF3B30' },
  outputContainer: {
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    padding: 12,
    marginTop: 20,
  },
  outputTitle: { color: '#fff', fontWeight: 'bold', marginBottom: 8 },
  output: {
    color: '#00ff00',
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
})
