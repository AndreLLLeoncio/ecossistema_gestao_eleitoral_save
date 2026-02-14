import { useEffect, useState } from 'react'
import { StyleSheet, View, Text } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { getSession } from '@/src/stores/session'
import { listarEntrevistas } from '@/src/services/api'


export function Meta({}) {
  const [totalHoje, setTotalHoje] = useState(0)
  const session = getSession()

  useEffect(() => {
    if (!session) return

    const carregarEntrevistasHoje = async () => {
      try {
        // Pegar início e fim do dia atual em UTC
        const hoje = new Date()
        const ano = hoje.getFullYear()
        const mes = hoje.getMonth()
        const dia = hoje.getDate()
        
        // Criar datas em UTC para evitar problemas de timezone
        const inicioHoje = new Date(Date.UTC(ano, mes, dia, 0, 0, 0, 0))
        const fimHoje = new Date(Date.UTC(ano, mes, dia, 23, 59, 59, 999))

        console.log('📊 Buscando entrevistas do dia:', {
          hoje: hoje.toISOString(),
          inicioHoje: inicioHoje.toISOString(),
          fimHoje: fimHoje.toISOString(),
          pesquisadorId: session.user.id,
        })

        const entrevistas = await listarEntrevistas({
          pesquisadorId: session.user.id,
          finalizada: true, // Apenas entrevistas finalizadas
          dataInicio: inicioHoje.toISOString(),
          dataFim: fimHoje.toISOString(),
        })

        console.log('📊 Entrevistas retornadas:', entrevistas.length)
        
        // Filtro adicional no frontend para garantir
        const entrevistasHoje = entrevistas.filter(e => {
          const dataEntrevista = new Date(e.dataInicio)
          const mesmaData = (
            dataEntrevista.getUTCFullYear() === ano &&
            dataEntrevista.getUTCMonth() === mes &&
            dataEntrevista.getUTCDate() === dia
          )
          return mesmaData
        })

        console.log('📊 Entrevistas após filtro adicional:', entrevistasHoje.length)
        console.log('📊 Detalhes:', entrevistasHoje.map(e => ({
          id: e.id,
          dataInicio: e.dataInicio,
          data: new Date(e.dataInicio).toLocaleDateString('pt-BR'),
        })))

        setTotalHoje(entrevistasHoje.length)
      } catch (error) {
        console.error('Erro ao carregar entrevistas do dia:', error)
      }
    }

    carregarEntrevistasHoje()
  }, [session])

  const meta = 50
  const percentual = Math.round((totalHoje / meta) * 100)
  const faltam = meta - totalHoje

  return (
    <View style={styles.main}>
      <View style={styles.top}>
        <View style={styles.metasHoje}>
          <Text style={styles.textTop}>Metas de Hoje</Text>
          <View style={styles.metaValores}>
            <Text style={styles.valor1}>{totalHoje}</Text>
            <Text style={styles.valor2}>/{meta}</Text>
          </View>
        </View>
        <View style={styles.metaIcone}><Feather name="trending-up" size={24} color="white" /></View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.statusTrack}>
          <View style={[styles.statusFill, { width: `${percentual}%` }]} />
        </View>
        <View style={styles.statusTextArea}>
          <Text style={styles.statusText}>{percentual}% concluído</Text>
          <Text style={styles.statusDot}>•</Text>
          <Text style={styles.statusText}>Faltam {faltam} visitas</Text>
        </View>
      </View>
    </View>
  )
}



const styles = StyleSheet.create({
  main: {
    width: '95%',
    height: 200,
    backgroundColor: '#166BCA',
    alignSelf: 'center',
    marginTop: 20,
    borderRadius: 15,
  },
  top:{
    width: '100%',
    height: '50%',
  },
  textTop: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  metaValores:{
    flexDirection: 'row',
    alignItems: 'center',
  },
  valor1:{
    color: '#fff',
    fontSize: 40,
    fontWeight: '700',
  },
  valor2:{
    color: '#B8D1EE',
    marginTop: 20,
    fontSize: 24,
    fontWeight: '700',
  },
  metasHoje:{
    padding: 15,
    height: '100%',
    width: '50%',
  },
  metaIcone:{
    backgroundColor: '#4488D4',
    width: 50,
    height: 50,
    position: 'absolute',
    right: 15,
    top: 15,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottom:{
    height: '50%',
    paddingHorizontal: 15,
  },
  statusTrack: {
    height: 15,
    borderRadius: 10,
    backgroundColor: '#277BD9',
    overflow: 'hidden',
    marginTop: 25,
  },
  statusFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  statusTextArea:{
    flexDirection: 'row',
    marginTop: 10,
    alignItems: 'center',
  },
  statusText: {
    color: '#E7EFF8',
    fontSize: 14,
  },
  statusDot: {
    marginHorizontal: 6,
    fontSize: 20,
    color: '#E7EFF8',
  }
})

