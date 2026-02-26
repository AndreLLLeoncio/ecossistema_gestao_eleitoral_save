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
  Text,
} from 'react-native'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { Navbar } from '@/src/components/Navbar'
import Feather from '@expo/vector-icons/Feather';
import { Progress } from '@/src/components/Progress'

import { ThemedText } from '../../src/components/ThemedText'
import { ThemedView } from '../../src/components/ThemedView'
import { obterEntrevista } from '../../src/services/api'
import { salvarRespostaLocal, finalizarEntrevistaLocal } from '../../src/services/db'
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
        const entrevistaRaw = await obterEntrevista(entrevistaId)
        if (!mounted) return
        if (!entrevistaRaw) {
          setError('Entrevista não encontrada')
          setEntrevista(null)
          return
        }
        // Garante que questionario sempre existe e tem questoes
        const entrevista: Entrevista = {
          id: entrevistaRaw.id,
          questionario: {
            id: entrevistaRaw.questionario?.id ?? 100,
            titulo: entrevistaRaw.questionario?.titulo ?? 'Questionário',
            questoes: entrevistaRaw.questionario?.questoes ?? [],
          },
        }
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

      const questoes = entrevista.questionario.questoes
      for (const questao of questoes) {
        const resposta = respostas[questao.id]
        if (resposta) {
          await salvarRespostaLocal({
            questaoId: questao.id,
            entrevistaId: entrevistaId,
            opcaoTexto: resposta.opcaoTexto,
            justificativa: resposta.justificativa,
          })
        }
      }

      await finalizarEntrevistaLocal(entrevistaId)
      router.replace('/concluido')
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
  const progresso = Math.round(((currentQuestionIndex + 1) / questoes.length) * 100)

  return (
    <ThemedView style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />

      <Navbar />
      <Progress currentStep={2} />
      <View style={styles.header}>
        <ThemedText type="title">{entrevista.questionario.titulo}</ThemedText>
        <View style={styles.progressRow}>
          <ThemedText style={styles.progressText}>
            Questão {currentQuestionIndex + 1} de {questoes.length}
          </ThemedText>
          <ThemedText style={styles.progressPercent}>{progresso}% concluído</ThemedText>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progresso}%` }]} />
        </View>
      </View>

      {error && <ThemedText style={styles.error}>{error}</ThemedText>}

      <View style={styles.content}>
        <View style={styles.questionCard}>
          <ThemedText type="defaultSemiBold" style={styles.questionText}>
            {questaoAtual.enunciado}
          </ThemedText>

          {/* {questaoAtual.justificativa && (
            <ThemedText style={styles.justificativa}>{questaoAtual.justificativa}</ThemedText>
          )} */}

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
              <Text style={styles.justificacaoLabel}>Justifique (opcional)</Text>
              <TextInput
                placeholder="Digite sua observação aqui..."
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

          <View style={styles.footer}>
            {/* <Pressable
              style={[styles.buttonSecondary, currentQuestionIndex === 0 && styles.buttonDisabled]}
              onPress={handleAnterior}
              disabled={currentQuestionIndex === 0}>
              <ThemedText style={styles.buttonSecondaryText}>← Anterior</ThemedText>
            </Pressable> */}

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
                <ThemedText style={styles.buttonText}>Próxima</ThemedText>
                <Feather name="arrow-right" size={20} color="#fff" />
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 12,
  },
  header: {
    gap: 4,
    paddingHorizontal: 20,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  progressText: {
    color: '#314157',
    fontSize: 16,
    fontWeight: '500',
  },
  progressPercent: {
    color: '#61738D',
    fontSize: 16,
    fontWeight: '500',
  },
  progressBar: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#166BCA',
    borderRadius: 999,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    backgroundColor: '#F8F9FB',
  },
  contentContainer: {
    paddingVertical: 12,
  },
  questionCard: {
    backgroundColor: '#F8F9FB',
    borderRadius: 12,
    padding: 16,
    gap: 16,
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
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E1E8F0',
    borderRadius: 12,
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
    paddingHorizontal: 12,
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
    backgroundColor: '#fff',
  },
  opcaoSelecionada: {
    borderColor: '#166BCA',
    backgroundColor: '#fff',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  radioSelecionado: {
    borderColor: '#166BCA',
    backgroundColor: '#166BCA',
  },
  opcaoText: {
    flex: 1,
  },
  opcaoTextoSelecionado: {
    color: '#166BCA',
    fontWeight: '500',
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
    padding: 20,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E1E8F0',
    borderRadius: 12,
  },
  button: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 12,
    backgroundColor: '#166BCA',
    gap: 8,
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
