import { StyleSheet, View, Text } from 'react-native'
import Feather from '@expo/vector-icons/Feather';


export function Status({}) {
  return (
    <View style={styles.main}>

      <View style={styles.pesquisas}>
        <View style={styles.diaIcon}>
          <Feather name="check-circle" size={30} color="#00A53D" />
        </View>
        <Text style={styles.diaText1}>Pesquisas Feitas Hoje</Text>
        <Text style={styles.qtdDia}>15</Text>
        <Text style={styles.diaText2}>Hoje</Text>
      </View>

      <View style={styles.pesquisas}>
        <View style={styles.semanaIcon}>
          <Feather name="calendar" size={30} color="#166BCA" />
        </View>
        <Text style={styles.semanaText1}>Total esta Semana</Text>
        <Text style={styles.qtdSemana}>47</Text>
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

