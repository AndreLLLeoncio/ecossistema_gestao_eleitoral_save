import { useEffect, useState } from 'react'
import { StyleSheet, View, Text } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { getSession } from '@/src/stores/session'
import { listarEntrevistas } from '@/src/services/api'


export function Status({}) {
  const [totalHoje, setTotalHoje] = useState(0)
  const [totalSemana, setTotalSemana] = useState(0)
  const session = getSession()

  useEffect(() => {
    if (!session) return

    const carregarEstatisticas = async () => {
      try {
        const hoje = new Date()
        const ano = hoje.getFullYear()
        const mes = hoje.getMonth()
        const dia = hoje.getDate()
        
        // Data de hoje (00:00:00 até 23:59:59 em UTC)
        const inicioHoje = new Date(Date.UTC(ano, mes, dia, 0, 0, 0, 0))
        const fimHoje = new Date(Date.UTC(ano, mes, dia, 23, 59, 59, 999))

        // Data de 7 dias atrás
        const inicioSemana = new Date(Date.UTC(ano, mes, dia - 6, 0, 0, 0, 0))

        console.log('📊 Status - Buscando estatísticas:', {
          pesquisadorId: session.user.id,
          inicioHoje: inicioHoje.toISOString(),
          fimHoje: fimHoje.toISOString(),
          inicioSemana: inicioSemana.toISOString(),
        })

        // Buscar entrevistas de hoje
        const entrevistasHojeRaw = await listarEntrevistas({
          pesquisadorId: session.user.id,
          finalizada: true,
          dataInicio: inicioHoje.toISOString(),
          dataFim: fimHoje.toISOString(),
        })

        // Filtro adicional para garantir apenas hoje
        const entrevistasHoje = entrevistasHojeRaw.filter(e => {
          const dataEntrevista = new Date(e.dataInicio)
          return (
            dataEntrevista.getUTCFullYear() === ano &&
            dataEntrevista.getUTCMonth() === mes &&
            dataEntrevista.getUTCDate() === dia
          )
        })

        // Buscar entrevistas da semana
        const entrevistasSemanaRaw = await listarEntrevistas({
          pesquisadorId: session.user.id,
          finalizada: true,
          dataInicio: inicioSemana.toISOString(),
          dataFim: fimHoje.toISOString(),
        })

        // Filtro adicional para garantir apenas últimos 7 dias
        const entrevistasSemana = entrevistasSemanaRaw.filter(e => {
          const dataEntrevista = new Date(e.dataInicio)
          return dataEntrevista >= inicioSemana && dataEntrevista <= fimHoje
        })

        console.log('📊 Status - Hoje:', entrevistasHoje.length, 'Semana:', entrevistasSemana.length)

        setTotalHoje(entrevistasHoje.length)
        setTotalSemana(entrevistasSemana.length)
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
      }
    }

    carregarEstatisticas()
  }, [session])

  return (
    <View style={styles.main}>

      <View style={styles.pesquisas}>
        <View style={styles.diaIcon}>
          <Feather name="check-circle" size={30} color="#00A53D" />
        </View>
        <Text style={styles.diaText1}>Pesquisas Feitas Hoje</Text>
        <Text style={styles.qtdDia}>{totalHoje}</Text>
        <Text style={styles.diaText2}>Hoje</Text>
      </View>

      <View style={styles.pesquisas}>
        <View style={styles.semanaIcon}>
          <Feather name="calendar" size={30} color="#166BCA" />
        </View>
        <Text style={styles.semanaText1}>Total esta Semana</Text>
        <Text style={styles.qtdSemana}>{totalSemana}</Text>
        <Text style={styles.semanaText2}>Últimos 7 dias</Text>
      </View>
    </View>
  )
}



const styles = StyleSheet.create({
  main: {
    width: '95%',
    alignSelf: 'center',
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  pesquisas: {
    borderWidth: 1,
    borderColor: '#E1E8F0',
    borderRadius: 20,
    width: '50%',
    height: 230,
    backgroundColor: '#fff',
  },
  diaIcon: {
    backgroundColor: '#EFFDF4',
    width: 60,
    height: 60,
    borderRadius: 10,
    margin: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diaText1: {
    color: '#45556C',
    fontSize: 16,
    marginLeft: 20,
    marginBottom: 10,
  },
  qtdDia: {
    color: 'black',
    fontSize: 35,
    marginLeft: 20,
    fontWeight: '600',
    marginBottom: 5,
  },
  diaText2: {
    color: '#00A53D',
    fontSize: 16,    
    marginLeft: 20,
    fontWeight: '500',
  },
  semanaIcon: {
    backgroundColor: '#EFF6FF',
    width: 60,
    height: 60,
    borderRadius: 10,
    margin: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  semanaText1: {
    color: '#45556C',
    fontSize: 16,
    marginLeft: 20,
    marginBottom: 10,
  },
  qtdSemana: {
    color: 'black',
    fontSize: 35,
    marginLeft: 20,
    fontWeight: '600',
    marginBottom: 5,
  },
  semanaText2: {
    color: '#166BCA',
    fontSize: 16,    
    marginLeft: 20,
    fontWeight: '500',
  },
})

