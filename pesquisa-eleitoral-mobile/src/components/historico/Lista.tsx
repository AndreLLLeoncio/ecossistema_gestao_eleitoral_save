import { useCallback, useState, useEffect } from 'react'
import { View, StyleSheet, Text, ScrollView, ActivityIndicator, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather'
import { useFocusEffect } from 'expo-router'
import type { FiltroHistorico } from './Header'
import { getSession } from '@/src/stores/session'
import { listarEntrevistasLocais, obterQuestionarioLocal, obterRespostasPorEntrevistaId, listarUsuariosLocal } from '@/src/services/db'
import { router } from 'expo-router'

type ListaProps = {
  filtro: FiltroHistorico
}

type Entrevista = {
  id: number
  dataInicio: string
  dataFim: string | null
  finalizada: boolean
  usuario: { nome: string }
  questionario: { titulo: string; questoes: any[] }
  respostas: any[]
}

export function Lista({ filtro }: ListaProps) {
  const [entrevistas, setEntrevistas] = useState<Entrevista[]>([])
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)

  useEffect(() => {
    (async () => {
      const sess = await getSession()
      setSession(sess)
    })()
  }, [])

  useFocusEffect(
    useCallback(() => {
      if (!session) return

      const carregarEntrevistas = async () => {
        try {
          setLoading(true)

          let filtroFinalizada: boolean | undefined
          if (filtro === 'completos') {
            filtroFinalizada = true
          } else if (filtro === 'pendentes') {
            filtroFinalizada = false
          }

          const data = await listarEntrevistasLocais({
            pesquisadorId: session.user.id,
            finalizada: filtroFinalizada,
          })
          const usuarios = await listarUsuariosLocal();
          const usuarioMap = new Map(usuarios.map(u => [u.id, u]));

          const entrevistasCompletas = await Promise.all(
            data.map(async (e: any) => {
              const questionario = e.questionarioId
                ? await obterQuestionarioLocal(e.questionarioId)
                : undefined
              const respostas = await obterRespostasPorEntrevistaId(e.id)
              const usuario = e.usuarioId === 17
                ? { nome: 'Anônimo' }
                : (usuarioMap.get(e.usuarioId) || { nome: 'Desconhecido' });
              return {
                ...e,
                usuario,
                questionario: questionario || { titulo: '', questoes: [] },
                respostas: respostas || [],
              }
            })
          )
          setEntrevistas(
            entrevistasCompletas.sort((a, b) => new Date(b.dataInicio).getTime() - new Date(a.dataInicio).getTime())
          )
        } catch (error) {
          console.error('Erro ao carregar entrevistas:', error)
        } finally {
          setLoading(false)
        }
      }

      carregarEntrevistas()
    }, [session, filtro])
  )

  if (loading) {
    return (
      <View style={styles.main}>
        <ActivityIndicator size="large" color="#166BCA" />
      </View>
    )
  }

  if (entrevistas.length === 0) {
    return (
      <View style={styles.main}>
        <Text style={styles.emptyText}>Nenhuma entrevista encontrada</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      <View style={styles.main}>
        {entrevistas.map((entrevista) => {
          const dataInicio = new Date(entrevista.dataInicio)
          const totalQuestoes = entrevista.questionario?.questoes?.length || 0
          const respostasCount = entrevista.respostas?.length || 0

          // Permitir editar apenas entrevistas não finalizadas
          const isPendente = !entrevista.finalizada

          const handlePress = () => {
            if (isPendente) {
              router.push(`/responder/${entrevista.id}`)
            }
          }

          if (isPendente) {
            return (
              <Pressable
                key={entrevista.id}
                style={styles.card}
                onPress={handlePress}
              >
                <View style={styles.cardContent}>
                  <View style={styles.text}>
                    <Text style={styles.cardText1}>{entrevista.usuario.nome}</Text>
                    <View style={styles.info}>
                      <Feather name="calendar" size={11} color="#62748E" />
                      <Text style={styles.cardText2}>
                        {dataInicio.toLocaleDateString('pt-BR')}
                      </Text>
                      <Feather name="clock" size={11} color="#62748E" />
                      <Text style={styles.cardText2}>
                        {dataInicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                      <Text style={styles.cardText2}>
                        {respostasCount}/{totalQuestoes} perguntas
                      </Text>
                    </View>
                  </View>
                  <View style={[
                    styles.status,
                    entrevista.finalizada ? styles.statusCompleto : styles.statusPendente
                  ]}>
                    <Text style={[
                      styles.statusText,
                      entrevista.finalizada ? styles.statusTextoCompleto : styles.statusTextoPendente
                    ]}>
                      {entrevista.finalizada ? 'Completo' : 'Pendente'}
                    </Text>
                  </View>
                </View>
                <View style={[
                  styles.statusLine,
                  entrevista.finalizada ? styles.statusLineCompleto : styles.statusLinePendente
                ]}></View>
              </Pressable>
            )
          } else {
            return (
              <View key={entrevista.id} style={styles.card}>
                <View style={styles.cardContent}>
                  <View style={styles.text}>
                    <Text style={styles.cardText1}>{entrevista.usuario.nome}</Text>
                    <View style={styles.info}>
                      <Feather name="calendar" size={11} color="#62748E" />
                      <Text style={styles.cardText2}>
                        {dataInicio.toLocaleDateString('pt-BR')}
                      </Text>
                      <Feather name="clock" size={11} color="#62748E" />
                      <Text style={styles.cardText2}>
                        {dataInicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                      <Text style={styles.cardText2}>
                        {respostasCount}/{totalQuestoes} perguntas
                      </Text>
                    </View>
                  </View>
                  <View style={[
                    styles.status,
                    entrevista.finalizada ? styles.statusCompleto : styles.statusPendente
                  ]}>
                    <Text style={[
                      styles.statusText,
                      entrevista.finalizada ? styles.statusTextoCompleto : styles.statusTextoPendente
                    ]}>
                      {entrevista.finalizada ? 'Completo' : 'Pendente'}
                    </Text>
                  </View>
                </View>
                <View style={[
                  styles.statusLine,
                  entrevista.finalizada ? styles.statusLineCompleto : styles.statusLinePendente
                ]}></View>
              </View>
            )
          }
        })}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 200,
  },
  main: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 20,
  },
  card: {
    width: '90%',
    borderWidth: 2,
    borderRadius: 8,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    gap: 30,
    paddingVertical: 30,
  },
  cardContent: {
    width: '95%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  text: {
    gap: 10,
    flex: 1,
    marginRight: 8
  },
  cardText1: {
    color: '#1D293D',
    fontSize: 20,
    fontWeight: '700',
    flexShrink: 1,
  },
  cardText2: {
    color: '#62748E',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 4,
    marginRight: 12,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  status: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    marginLeft: 'auto',
    paddingHorizontal: 15,
    paddingVertical: 7,
  },
  statusCompleto: {
    backgroundColor: '#DCFCE7',
  },
  statusPendente: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    fontSize: 15,
  },
  statusTextoCompleto: {
    color: '#22C55E',
  },
  statusTextoPendente: {
    color: '#F59E0B',
  },
  statusLine: {
    width: "95%",
    height: 10,
    borderRadius: 99,
    alignSelf: 'center',
  },
  statusLineCompleto: {
    backgroundColor: '#22C55E',
  },
  statusLinePendente: {
    backgroundColor: '#F59E0B',
  },
})
