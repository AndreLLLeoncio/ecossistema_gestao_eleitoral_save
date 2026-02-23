import { useCallback, useState } from 'react'
import { View, StyleSheet, Text, ActivityIndicator } from "react-native"
import Feather from '@expo/vector-icons/Feather'
import { useFocusEffect } from 'expo-router'
import { getSession } from '@/src/stores/session'
import { listarEntrevistas } from '@/src/services/api'

export function Cards() {
  const [total, setTotal] = useState(0)
  const [finalizados, setFinalizados] = useState(0)
  const [pendentes, setPendentes] = useState(0)
  const [loading, setLoading] = useState(true)
  const session = getSession()

  useFocusEffect(
    useCallback(() => {
      if (!session) return

      const carregarEstatisticas = async () => {
      try {
        setLoading(true)
        
        const todasEntrevistas = await listarEntrevistas({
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
              <Feather name="calendar" size={30} color="#166BCA" />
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
              <Feather name="check-circle" size={30} color="#00A63E" />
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
              <Feather name="clock" size={30} color="#F54900" />
            </View>
          </View>
          <Text style={styles.cardText2}>Aguardando</Text>
        </View>

      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    marginTop: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  main: {
    width: '85%',
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
},
  card: {
    width: '32%',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
  },
  cardText: {
    fontSize: 20,
    color: '#45556C',
  },
  cardNumber: {
    fontSize: 30,
    fontWeight: '600',
    color: '#111827',
  },
  cardText2: {
    fontSize: 15,
    color: '#6B7280',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
})
