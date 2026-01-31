import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'

import { ThemedText } from '../src/components/ThemedText'
import { ThemedView } from '../src/components/ThemedView'
import {
  iniciarEntrevista,
  listarQuestionarios,
} from '../src/services/api'
import { getSession } from '../src/stores/session'
import { getCurrentLocation } from '../src/utils/geolocation'

type Questionario = {
  id: number
  titulo: string
  descricao?: string
  ativo?: boolean
}

export default function QuestionarioScreen() {
  const session = getSession()
  const params = useLocalSearchParams<{ usuarioId?: string }>()
  const usuarioId = params.usuarioId ? parseInt(params.usuarioId, 10) : null

  const [questionarios, setQuestionarios] = useState<Questionario[]>([])
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session || !usuarioId) {
      router.replace('/cidadao')
      return
    }

    let mounted = true
    const load = async () => {
      try {
        setError(null)
        const qs = await listarQuestionarios()
        if (!mounted) return
        setQuestionarios(qs)
        const ativo = qs.find((q) => q.ativo !== false)
        setSelecionadoId(ativo ? ativo.id : qs[0]?.id || null)
      } catch (err: any) {
        if (!mounted) return
        setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [session, usuarioId])

  const handleIniciar = async () => {
    if (!session || !usuarioId || !selecionadoId) {
      setError('Dados incompletos')
      return
    }

    try {
      setSaving(true)
      setError(null)

      // Capturar localização
      const location = await getCurrentLocation()

      const entrevista = await iniciarEntrevista({
        questionarioId: selecionadoId,
        usuarioId,
        pesquisadorId: session.user.id,
        latitude: location?.latitude,
        longitude: location?.longitude,
      })

      router.push({ pathname: '/responder/[id]', params: { id: String(entrevista.id) } })
    } catch (err: any) {
      setError(err.message || 'Erro ao iniciar entrevista')
    } finally {
      setSaving(false)
    }
  }

  if (!session || !usuarioId) return null

  return (
    <ThemedView style={styles.screen}>
      <ThemedText type="title">Selecionar Questionário</ThemedText>
      <ThemedText style={styles.subtitle}>
        Escolha o questionário que deseja responder.
      </ThemedText>

      {loading && <ActivityIndicator size="large" color="#0a7ea4" />}
      {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}

      {!loading && (
        <View style={styles.card}>
          <ThemedText type="defaultSemiBold">Questionários disponíveis</ThemedText>

          <FlatList
            data={questionarios}
            keyExtractor={(item) => String(item.id)}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <ThemedText style={styles.empty}>Nenhum questionário disponível.</ThemedText>
            }
            renderItem={({ item }) => {
              const active = selecionadoId === item.id
              return (
                <Pressable
                  style={[styles.questionarioItem, active && styles.active]}
                  onPress={() => setSelecionadoId(item.id)}>
                  <View style={styles.questionarioContent}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={active ? styles.activeText : undefined}>
                      {item.titulo}
                    </ThemedText>
                    {item.descricao && (
                      <ThemedText style={styles.descricao}>{item.descricao}</ThemedText>
                    )}
                  </View>
                  <View
                    style={[styles.checkbox, active && styles.checkboxActive]}
                  />
                </Pressable>
              )
            }}
          />

          <Pressable
            style={[styles.button, !selecionadoId && styles.buttonDisabled]}
            onPress={handleIniciar}
            disabled={saving || !selecionadoId}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.buttonText}>Responder</ThemedText>
            )}
          </Pressable>
        </View>
      )}
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  subtitle: {
    color: '#6b7280',
  },
  card: {
    gap: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    flex: 1,
  },
  questionarioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
    gap: 12,
  },
  active: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e0f2fe',
  },
  questionarioContent: {
    flex: 1,
    gap: 4,
  },
  activeText: {
    color: '#0a7ea4',
  },
  descricao: {
    fontSize: 13,
    color: '#6b7280',
  },
  separator: {
    height: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  checkboxActive: {
    borderColor: '#0a7ea4',
    backgroundColor: '#0a7ea4',
  },
  empty: {
    textAlign: 'center',
    color: '#6b7280',
  },
  button: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  error: {
    color: '#dc2626',
  },
})

