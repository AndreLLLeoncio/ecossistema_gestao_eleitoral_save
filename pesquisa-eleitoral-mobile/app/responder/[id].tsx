import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  BackHandler,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,     
} from 'react-native'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useFocusEffect } from 'expo-router'
import { Navbar } from '@/src/components/Navbar'
import Feather from '@expo/vector-icons/Feather';
import { Progress } from '@/src/components/Progress'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ThemedText } from '../../src/components/ThemedText'
import { ThemedView } from '../../src/components/ThemedView'
import { obterEntrevista } from '../../src/services/api'
import { salvarRespostaLocal, finalizarEntrevistaLocal, obterRespostasPorEntrevistaId, excluirEntrevistaLocal } from '../../src/services/db'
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
  const [session, setSession] = useState<any | undefined>(undefined)
  const params = useLocalSearchParams<{ id?: string }>()
  const entrevistaId = params.id ? parseInt(params.id, 10) : null
  const insets = useSafeAreaInsets()
  const [entrevista, setEntrevista] = useState<Entrevista | null>(null)
  const [respostas, setRespostas] = useState<RespostaState>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const respostasRef = useRef<RespostaState>({})
  const [showCancelarModal, setShowCancelarModal] = useState(false)

  useEffect(() => {
    let mounted = true;
    (async () => {
      const sess = await getSession()
      if (!mounted) return;
      setSession((prev: any | undefined) => (prev === undefined ? (sess ?? null) : prev))
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (session === null || !entrevistaId) {
      router.replace('/cidadao')
      return
    }
    if (session === undefined) return

    let mounted = true
    const load = async () => {
      try {
        setError(null)
        const entrevistaRaw = await obterEntrevista(entrevistaId)
        if (!mounted) return
        if (!entrevistaRaw) {
          setError('Entrevista não encontrada')
          return
        }
        const entrevista: Entrevista = {
          id: entrevistaRaw.id,
          questionario: {
            id: entrevistaRaw.questionario?.id ?? 100,
            titulo: entrevistaRaw.questionario?.titulo ?? 'Questionário',
            questoes: entrevistaRaw.questionario?.questoes ?? [],
          },
        }
        const respostasSalvas: any[] = await obterRespostasPorEntrevistaId(entrevistaId)
        if (!mounted) return

        const respostasIniciais = respostasSalvas.reduce((acc, resposta) => {
          if (!resposta?.questaoId) return acc
          acc[resposta.questaoId] = {
            opcaoTexto: resposta.opcaoTexto ?? undefined,
            justificativa: resposta.justificativa ?? undefined,
          }
          return acc
        }, {} as RespostaState)

        const questoes = entrevista.questionario.questoes
        const primeiraSemResposta = questoes.findIndex(
          (q) => !respostasIniciais[q.id]?.opcaoTexto
        )

        if (questoes.length > 0) {
          setCurrentQuestionIndex(
            primeiraSemResposta === -1 ? questoes.length - 1 : primeiraSemResposta
          )
        }

        setRespostas(respostasIniciais)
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

  useEffect(() => {
    respostasRef.current = respostas
  }, [respostas])

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (currentQuestionIndex > 0) {
          setCurrentQuestionIndex((prev) => Math.max(prev - 1, 0))
          return true
        }
        return false
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress)

      return () => {
        subscription.remove()
      }
    }, [currentQuestionIndex])
  )

  const persistirRespostas = async (respostasParaSalvar: RespostaState) => {
    if (!entrevistaId) return

    const entradas = Object.entries(respostasParaSalvar)
    for (const [questaoIdStr, resposta] of entradas) {
      if (!resposta?.opcaoTexto) continue
      const questaoId = Number(questaoIdStr)
      if (!Number.isFinite(questaoId)) continue

      await salvarRespostaLocal({
        questaoId,
        entrevistaId,
        opcaoTexto: resposta.opcaoTexto,
        justificativa: resposta.justificativa,
      })
    }
  }

  useEffect(() => {
    return () => {
      void persistirRespostas(respostasRef.current)
    }
  }, [entrevistaId])

  const handleResponder = async (questaoId: number, opcaoTexto?: string, justificativa?: string) => {
    setRespostas((prev) => ({
      ...prev,
      [questaoId]: {
        opcaoTexto,
        justificativa,
      },
    }))

    if (!entrevistaId || !opcaoTexto) return

    try {
      await salvarRespostaLocal({
        questaoId,
        entrevistaId,
        opcaoTexto,
        justificativa,
      })
    } catch (err) {
      console.error('Erro ao salvar progresso da resposta:', err)
    }
  }

  const handleProxima = async () => {
    if (!entrevista || currentQuestionIndex >= entrevista.questionario.questoes.length - 1) return

    try {
      await persistirRespostas(respostasRef.current)
      setCurrentQuestionIndex((prev) => prev + 1)
    } catch (err) {
      setError('Não foi possível salvar o progresso')
      console.error('Erro ao salvar antes de avançar:', err)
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

      await persistirRespostas(respostasRef.current)

      await finalizarEntrevistaLocal(entrevistaId)
      router.replace('/concluido')
    } catch (err: any) {
      setError(err.message || 'Erro ao finalizar entrevista')
    } finally {
      setSaving(false)
    }
  }

  const handleCancelar = () => {
    setShowCancelarModal(true)
  }

  const confirmarCancelar = async () => {
    setShowCancelarModal(false)

    try {
      if (entrevistaId) {
        await excluirEntrevistaLocal(entrevistaId)
      }
      setRespostas({})
      respostasRef.current = {}
      setCurrentQuestionIndex(0)
      setError(null)
    } finally {
      router.replace('/home')
    }
  }

  if (session === undefined || !entrevistaId) return null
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
  if (questoes.length === 0) {
    return (
      <ThemedView style={styles.screen}>
        <ThemedText style={styles.error}>Nenhuma questão encontrada para esta entrevista</ThemedText>
        <Pressable style={styles.button} onPress={() => router.replace('/cidadao')}>
          <ThemedText style={styles.buttonText}>Voltar</ThemedText>
        </Pressable>
      </ThemedView>
    )
  }

  const questaoAtual = questoes[currentQuestionIndex]
  const respostaAtual = respostas[questaoAtual.id] || {}
  const totalRespondidas = questoes.filter((q) => !!respostas[q.id]?.opcaoTexto).length
  const progresso = Math.round(((currentQuestionIndex + 1) / questoes.length) * 100)

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}> 
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar />
      <View style={styles.titulo}>
        <Text style={styles.tituloText}>{entrevista.questionario.titulo}</Text>
      </View>
      <Progress currentStep={2} />
      <View style={styles.header}>
        
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            Questão {currentQuestionIndex + 1} de {questoes.length}
          </Text>
          <Text style={styles.progressPercent}>{totalRespondidas}/{questoes.length} respondidas</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progresso}%` }]} />
        </View>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <KeyboardAvoidingView
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        style={styles.content}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>
            {questaoAtual.enunciado}
          </Text>

          {/* {questaoAtual.justificativa && (
            <Text style={styles.justificativa}>{questaoAtual.justificativa}</Text>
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
                  <Text
                    style={[
                      styles.opcaoText,
                      selecionada && styles.opcaoTextoSelecionado,
                    ]}>
                    {opcao.texto}
                  </Text>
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
              <Pressable
                style={[styles.buttonPrimary, !respostaAtual.opcaoTexto && styles.buttonDisabled]}
                onPress={handleProxima}
                disabled={!respostaAtual.opcaoTexto}
              >
                <ThemedText style={styles.buttonText}>Próxima</ThemedText>
                <Feather name="arrow-right" size={20} color="#fff" />
              </Pressable>


            )}

          </View>
          <View style={styles.cancelarContainer}>
            <Pressable onPress={handleCancelar} style={styles.cancelarButton}>
              <Text style={styles.cancelarText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        transparent
        visible={showCancelarModal}
        animationType="fade"
        onRequestClose={() => setShowCancelarModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cancelar questionário</Text>
            <Text style={styles.modalText}>
              Se você cancelar agora, todas as respostas deste formulário serão apagadas e você
              voltará para a home.
            </Text>

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowCancelarModal(false)}
              >
                <Text style={styles.modalButtonSecondaryText}>Manter</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, styles.modalButtonDanger]}
                onPress={confirmarCancelar}
              >
                <Text style={styles.modalButtonDangerText}>Cancelar e sair</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  titulo: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#fff',
  },
  tituloText: {
    fontWeight: '700',
    fontSize: 17,
    color: '#1C398E'
  },
  header: {
    gap: 4,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    paddingBottom: 20,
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
    paddingBottom: 40,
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
  cancelarContainer: {
    marginTop: 30,
    alignItems: 'center',
  },
  cancelarButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  cancelarText: {
    color: '#dc2626',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    backgroundColor: '#fff',
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalText: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
  },
  modalActions: {
    marginTop: 24,
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  modalButtonSecondary: {
    backgroundColor: '#E2E8F0',
  },
  modalButtonSecondaryText: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
  },
  modalButtonDanger: {
    backgroundColor: '#DC2626',
  },
  modalButtonDangerText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
})
