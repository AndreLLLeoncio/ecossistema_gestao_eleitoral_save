import { View, StyleSheet, Text } from "react-native"

export function MapaComponent({}) {
  return (
    <View style={styles.full}>
      <View style={styles.main}>
        <View style={styles.map}></View>
        <View style={styles.legend}>
          <View style={styles.hojeItem}></View>
          <Text style={styles.legendText}>Coletas Hoje</Text>
          <View style={styles.posicaoItem}></View>
          <Text style={styles.legendText}>Voce esta aqui</Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    height: '40%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  main: {
    width: '90%',
    height: '100%',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 10,
  },
  map: {
    width: '100%',
    height: '90%',
  },
  legend: {
    width: '100%',
    height: '10%',
    borderTopWidth: 2,
    borderTopColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendText: {
    fontSize: 14,
    color: '#314158',
    fontWeight: '400',
    marginLeft: 10,
  },
  hojeItem: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#155DFC',
  },
  posicaoItem: {
    width: 15, 
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#00A63E',
    marginLeft: 20,
  },
})
