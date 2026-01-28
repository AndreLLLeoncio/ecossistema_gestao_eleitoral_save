import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'

import { ThemedText } from '../../src/components/ThemedText'
import { ThemedView } from '../../src/components/ThemedView'
import {
  obterEntrevista,
  responderQuestao,
  finalizarEntrevista,
} from '../../src/services/api'
import { getSession } from '../../src/stores/session'

type Opcao = {
  texto: string
}

type Questao = {
  id: number
  enunciado: string
  justificativa?: string
  opcoes: Opcao[]
}

type Entrevista = {
  id: number
  questionario: {
    id: number
    titulo: string
    questoes: Questao[]
  }
}

type RespostaState = {
  [questaoId: number]: {
    opcaoTexto?: string
    justificativa?: string
  }
}

export default function ResponderScreen() {
  const session = getSession()
  const params = useLocalSearchParams<{ id?: string }>()
  const entrevistaId = params.id ? parseInt(params.id, 10) : null

  const [entrevista, setEntrevista] = useState<Entrevista | null>(null)
  const [respostas, setRespostas] = useState<RespostaState>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  useEffect(() => {
    if (!session || !entrevistaId) {
      router.replace('/cidadao')
      return
    }

    let mounted = true
    const load = async () => {
      try {
        setError(null)
        const entrevista = await obterEntrevista(entrevistaId)
        if (!mounted) return
        setEntrevista(entrevista)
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
  }, [session, entrevistaId])

  const handleResponder = (questaoId: number, opcaoTexto?: string, justificativa?: string) => {
    setRespostas((prev) => ({
      ...prev,
      [questaoId]: {
        opcaoTexto,
        justificativa,
      },
    }))
  }

  const handleProxima = () => {
    if (entrevista && currentQuestionIndex < entrevista.questionario.questoes.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
    }
  }

  const handleAnterior = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1)
    }
  }

  const handleFinalizar = async () => {
    if (!session || !entrevistaId || !entrevista) {
      setError('Dados incompletos')
      return
    }

    try {
      setSaving(true)
      setError(null)

      // Submit all responses
      const questoes = entrevista.questionario.questoes
      for (const questao of questoes) {
        const resposta = respostas[questao.id]
        if (resposta) {
          await responderQuestao(
            entrevistaId,
            questao.id,
            resposta.opcaoTexto,
            resposta.justificativa,
          )
        }
      }

      // Finalize interview
      await finalizarEntrevista(entrevistaId)

      Alert.alert('Sucesso', 'Entrevista finalizada com sucesso!', [
        {
          text: 'OK',
          onPress: () => router.replace('/cidadao'),
        },
      ])
    } catch (err: any) {
      setError(err.message || 'Erro ao finalizar entrevista')
    } finally {
      setSaving(false)
    }
  }

  if (!session || !entrevistaId) return null
  if (loading) {
    return (
      <ThemedView style={styles.screen}>
        <ActivityIndicator size="large" color="#0a7ea4" />
      </ThemedView>
    )
  }
  if (!entrevista) {
    return (
      <ThemedView style={styles.screen}>
        <ThemedText style={styles.error}>Erro ao carregar entrevista</ThemedText>
        <Pressable style={styles.button} onPress={() => router.replace('/cidadao')}>
          <ThemedText style={styles.buttonText}>Voltar</ThemedText>
        </Pressable>
      </ThemedView>
    )
  }

  const questoes = entrevista.questionario.questoes
  const questaoAtual = questoes[currentQuestionIndex]
  const respostaAtual = respostas[questaoAtual.id] || {}
  const totalRespondidas = Object.keys(respostas).length

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.header}>
        <ThemedText type="title">{entrevista.questionario.titulo}</ThemedText>
        <ThemedText style={styles.progress}>
          Pergunta {currentQuestionIndex + 1} de {questoes.length} ({totalRespondidas} respondidas)
        </ThemedText>
      </View>

      {error && <ThemedText style={styles.error}>{error}</ThemedText>}

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.questionCard}>
          <ThemedText type="defaultSemiBold" style={styles.questionText}>
            {questaoAtual.enunciado}
          </ThemedText>

          {questaoAtual.justificativa && (
            <ThemedText style={styles.justificativa}>{questaoAtual.justificativa}</ThemedText>
          )}

          <View style={styles.opcoesContainer}>
            {questaoAtual.opcoes.map((opcao, index) => {
              const selecionada = respostaAtual.opcaoTexto === opcao.texto
              return (
                <Pressable
                  key={index}
                  style={[styles.opcao, selecionada && styles.opcaoSelecionada]}
                  onPress={() => handleResponder(questaoAtual.id, opcao.texto)}>
                  <View style={[styles.radio, selecionada && styles.radioSelecionado]} />
                  <ThemedText
                    style={[
                      styles.opcaoText,
                      selecionada && styles.opcaoTextoSelecionado,
                    ]}>
                    {opcao.texto}
                  </ThemedText>
                </Pressable>
              )
            })}
          </View>

          {respostaAtual.opcaoTexto && (
            <View style={styles.justificacaoContainer}>
              <ThemedText style={styles.justificacaoLabel}>Justificativa (opcional)</ThemedText>
              <TextInput
                placeholder="Explique sua resposta..."
                value={respostaAtual.justificativa || ''}
                onChangeText={(text) =>
                  handleResponder(questaoAtual.id, respostaAtual.opcaoTexto, text)
                }
                multiline
                numberOfLines={3}
                style={styles.justificacaoInput}
              />
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.buttonSecondary, currentQuestionIndex === 0 && styles.buttonDisabled]}
          onPress={handleAnterior}
          disabled={currentQuestionIndex === 0}>
          <ThemedText style={styles.buttonSecondaryText}>← Anterior</ThemedText>
        </Pressable>

        {currentQuestionIndex === questoes.length - 1 ? (
          <Pressable
            style={[styles.buttonPrimary, saving && styles.buttonDisabled]}
            onPress={handleFinalizar}
            disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.buttonText}>Finalizar</ThemedText>
            )}
          </Pressable>
        ) : (
          <Pressable style={styles.buttonPrimary} onPress={handleProxima}>
            <ThemedText style={styles.buttonText}>Próxima →</ThemedText>
          </Pressable>
        )}
      </View>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  header: {
    gap: 4,
  },
  progress: {
    color: '#6b7280',
    fontSize: 13,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: 12,
  },
  questionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  questionText: {
    fontSize: 16,
    lineHeight: 24,
  },
  justificativa: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 4,
  },
  justificacaoContainer: {
    marginTop: 14,
    gap: 8,
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
  },
  justificacaoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  justificacaoInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#fff',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  opcoesContainer: {
    gap: 10,
  },
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  opcaoSelecionada: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e0f2fe',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  radioSelecionado: {
    borderColor: '#0a7ea4',
    backgroundColor: '#0a7ea4',
  },
  opcaoText: {
    flex: 1,
  },
  opcaoTextoSelecionado: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  textarea: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondaryText: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  error: {
    color: '#dc2626',
  },
})
