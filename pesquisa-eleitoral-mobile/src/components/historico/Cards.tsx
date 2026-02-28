import { useCallback, useState, useEffect } from 'react'
import { View, StyleSheet, Text, ActivityIndicator, useWindowDimensions } from "react-native"
import Feather from '@expo/vector-icons/Feather'
import { useFocusEffect } from 'expo-router'
import { getSession } from '@/src/stores/session'
import { listarEntrevistasLocais } from '@/src/services/db'

export function Cards() {
  const [total, setTotal] = useState(0)
  const [finalizados, setFinalizados] = useState(0)
  const [pendentes, setPendentes] = useState(0)
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)
  const { width } = useWindowDimensions()


  useEffect(() => {
    (async () => {
      const sess = await getSession()
      setSession(sess)
    })()
  }, [])

  const isSmall = width < 500
  const styles = createStyles(isSmall)


  useFocusEffect(
    useCallback(() => {
      if (!session) return

      const carregarEstatisticas = async () => {
        try {
          setLoading(true)
          
          const todasEntrevistas = await listarEntrevistasLocais({
            pesquisadorId: session.user.id,
          })

          const finalizadas = todasEntrevistas.filter(e => e.finalizada)
          const pendentesLista = todasEntrevistas.filter(e => !e.finalizada)

          setTotal(todasEntrevistas.length)
          setFinalizados(finalizadas.length)
          setPendentes(pendentesLista.length)
        } catch (error) {
          console.error('Erro ao carregar estatísticas:', error)
        } finally {
          setLoading(false)
        }
      }

      carregarEstatisticas()
    }, [session])
  )

  if (loading) {
    return (
      <View style={styles.full}>
        <ActivityIndicator size="large" color="#166BCA" />
      </View>
    )
  }

  return (
    <View style={styles.full}>
      <View style={styles.main}>

        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardText}>Total</Text>
              <Text style={styles.cardNumber}>{total}</Text>
            </View>
            <View>
              <Feather name="calendar" size={styles.iconSize} color="#166BCA" />
            </View>
          </View>
          <Text style={styles.cardText2}>Entrevistas realizadas</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardText}>Completos</Text>
              <Text style={styles.cardNumber}>{finalizados}</Text>
            </View>
            <View>
              <Feather name="check-circle" size={styles.iconSize} color="#00A63E" />
            </View>
          </View>
          <Text style={styles.cardText2}>Finalizados</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardText}>Pendentes</Text>
              <Text style={styles.cardNumber}>{pendentes}</Text>
            </View>
            <View>
              <Feather name="clock" size={styles.iconSize} color="#F54900" />
            </View>
          </View>
          <Text style={styles.cardText2}>Aguardando</Text>
        </View>

      </View>
    </View>
  )
}

const createStyles = (isSmall: boolean) => {
  const iconSize = isSmall ? 20 : 30

  return {
    iconSize,
    ...StyleSheet.create({
      full: {
        width: '100%' as const,
        marginTop: 22,
        alignItems: 'center' as const,
        justifyContent: 'center' as const,
        marginBottom: 22,
      },
      main: {
        width: isSmall ? '90%' as const : '85%' as const,
        flexDirection: 'row' as const,
        gap: isSmall ? 0 : 12,
        alignItems: 'stretch' as const,
        justifyContent: 'space-between' as const,
      },
      card: {
        width: '32%' as const,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
      },
      cardContent: {
        flexDirection: 'row' as const,
        justifyContent: 'space-between' as const,
        padding: 12,
      },
      cardText: {
        fontSize: isSmall ? 13 : 20,
        color: '#45556C',
      },
      cardNumber: {
        fontSize: isSmall ? 22 : 30,
        fontWeight: '600' as const,
        color: '#111827',
      },
      cardText2: {
        fontSize: isSmall ? 10 : 15,
        color: '#6B7280',
        paddingHorizontal: 12,
        paddingBottom: 12,
      },
    })
  }
}