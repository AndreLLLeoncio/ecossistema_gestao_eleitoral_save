import { useState, useEffect, useRef } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import { ThemedText } from '../src/components/ThemedText'
import { ThemedView } from '../src/components/ThemedView'
import { sincronizar, resetarBancoDados } from '../src/services/api'
import { obterDadosPendentes } from '../src/services/db'
import { useIsOnline } from '../src/services/sync'

export default function SincronizarScreen() {
  const [loading, setLoading] = useState(false)
  const [pendentes, setPendentes] = useState<any>(null)
  const isOnline = useIsOnline()
  const autoSyncIniciado = useRef(false)

  const carregarPendentes = async () => {
    const dados = await obterDadosPendentes()
    setPendentes(dados)
  }

  const handleSincronizar = async () => {
    console.log('\\n\\nHANDLESINC INICIADO')
    try {
      setLoading(true)
      console.log('Chamando sincronizar()')
      const resultado = await sincronizar()
      console.log('sincronizar() retornou:', resultado)
      Alert.alert('Sucesso', 'Dados sincronizados!')
      console.log('Recarregando pendentes')
      await carregarPendentes()
      console.log('HANDLESINC CONCLUÍDO')
    } catch (err: any) {
      console.log('ERRO em HANDLESINC:', err.message)
      Alert.alert('Erro', err.message || 'Falha ao sincronizar')
    } finally {
      setLoading(false)
    }
  }

  const handleResetarBanco = async () => {
    Alert.alert(
      'Resetar banco?',
      'Isso vai deletar TODOS os dados locais e você precisará baixá-los novamente da API',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetarBancoDados()
              Alert.alert('Sucesso', 'Banco resetado! Recarregue o app.')
              await carregarPendentes()
            } catch (err: any) {
              Alert.alert('Erro', err.message || 'Falha ao resetar')
            }
          },
        },
      ]
    )
  }

  // Carrega pendentes ao abrir tela
  useEffect(() => {
    carregarPendentes()
  }, [])

  useEffect(() => {
    if (!isOnline) {
      autoSyncIniciado.current = false
      return
    }

    const totalPendentesLocal =
      (pendentes?.usuarios?.length || 0) +
      (pendentes?.entrevistas?.length || 0) +
      (pendentes?.respostas?.length || 0)

    if (loading || autoSyncIniciado.current || totalPendentesLocal === 0) {
      return
    }

    autoSyncIniciado.current = true
    handleSincronizar()
  }, [isOnline, pendentes, loading])

  const totalPendentes =
    (pendentes?.usuarios?.length || 0) +
    (pendentes?.entrevistas?.length || 0) +
    (pendentes?.respostas?.length || 0)

  return (
    <ThemedView style={styles.screen}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Sincronização</ThemedText>
          <View style={[styles.badge, isOnline ? styles.online : styles.offline]}>
            <ThemedText style={styles.badgeText}>
              {isOnline ? 'Online' : 'Offline'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.card}>
          <ThemedText style={styles.subtitle}>Dados pendentes de sincronização:</ThemedText>

          <View style={styles.statsRow}>
            <ThemedText style={styles.stat}>Usuários: {pendentes?.usuarios?.length || 0}</ThemedText>
          </View>

          <View style={styles.statsRow}>
            <ThemedText style={styles.stat}>
              📋 Entrevistas: {pendentes?.entrevistas?.length || 0}
            </ThemedText>
          </View>

          <View style={styles.statsRow}>
            <ThemedText style={styles.stat}>Respostas: {pendentes?.respostas?.length || 0}</ThemedText>
          </View>

          <View style={styles.divider} />

          <ThemedText style={styles.total}>Total: {totalPendentes} itens</ThemedText>
        </View>

        <Pressable
          style={[styles.button, (totalPendentes === 0 || loading) && styles.buttonDisabled]}
          onPress={handleSincronizar}
          disabled={totalPendentes === 0 || loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.buttonText}>
              {totalPendentes === 0 ? 'Nada para sincronizar' : 'Sincronizar agora'}
            </ThemedText>
          )}
        </Pressable>

        {/* <Pressable style={styles.buttonSecondary} onPress={() => router.push('/debug')}>
          <ThemedText style={styles.buttonSecondaryText}>🔧 Debug</ThemedText>
        </Pressable> */}

        {/* <Pressable style={styles.buttonDanger} onPress={handleResetarBanco}>
          <ThemedText style={styles.buttonDangerText}>🗑️ Resetar Banco</ThemedText>
        </Pressable> */}

        <Pressable style={styles.buttonSecondary} onPress={() => router.back()}>
          <ThemedText style={styles.buttonSecondaryText}>Voltar</ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { flex: 1 },
  content: { padding: 24 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 28, fontWeight: 'bold' },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  online: { backgroundColor: '#e8f5e9' },
  offline: { backgroundColor: '#ffebee' },
  badgeText: { fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  statsRow: {
    paddingVertical: 8,
  },
  stat: {
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 12,
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonSecondary: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  buttonSecondaryText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDanger: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff3333',
    marginBottom: 12,
  },
  buttonDangerText: {
    color: '#ff3333',
    fontSize: 16,
    fontWeight: '600',
  },
})
