import { StyleSheet, View, Text } from 'react-native'
import Feather from '@expo/vector-icons/Feather';

export function Dica({}) {
  return (
    <View style={styles.main}>
      <View style={styles.icon}>
        <Feather name="map-pin" size={30} color="#166BCA" />
      </View>
      <View style={styles.text}>
        <Text style={styles.text1}>Dica do dia</Text>
        <Text style={styles.text2}>Para obter melhores resultados, selecione áreas com maior movimentação de pessoas no período da tarde.</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  main: {
    width: '95%',
    height: 125,
    backgroundColor: '#EFF6FF',
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 15,
    borderColor: '#BDDBFF',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
  },
  icon: {
    height: "50%",
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#DBE9FD',
    borderRadius: 15,
  },
  text: {
    flexShrink: 1,
  },
  text1: {
    color: '#1B388E',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
  },
  text2: {
    fontSize: 14,
    color: '#166BCA',
  },
})

