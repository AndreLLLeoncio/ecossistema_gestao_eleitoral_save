import { StyleSheet, View, Text } from 'react-native'
import Feather from '@expo/vector-icons/Feather';


export function Meta({}) {
  return (
    <View style={styles.main}>
      <View style={styles.top}>
        <View style={styles.metasHoje}>
          <Text style={styles.textTop}>Metas de Hoje</Text>
          <View style={styles.metaValores}>
            <Text style={styles.valor1}>15</Text>
            <Text style={styles.valor2}>/50</Text>
          </View>
        </View>
        <View style={styles.metaIcone}><Feather name="trending-up" size={24} color="white" /></View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.statusTrack}>
          <View style={styles.statusFill} />
        </View>
        <View style={styles.statusTextArea}>
          <Text style={styles.statusText}>30% concluído</Text>
          <Text style={styles.statusDot}>•</Text>
          <Text style={styles.statusText}>Faltam 35 visitas</Text>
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
    width: '30%',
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

