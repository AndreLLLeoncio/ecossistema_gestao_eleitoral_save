import { View, StyleSheet, Text } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function ColetasRecentesComponent({}) {
  return (
    <View style={styles.full}>
      <View style={styles.main}>
        <Text style={styles.title}>Coletas Recentes</Text>
        <View style={styles.container}>
          <View style={styles.icon}><Feather name="map-pin" size={24} color="#155DFC" /></View>
          <View style={styles.text}>
            <Text style={styles.text1}>Ana Silva</Text>
            <Text style={styles.text2}>Coletado ha 15 min</Text>
          </View>

        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  main: {
    width: '90%',
  },
  title: {
    fontSize: 18,
    color: '#1D293D',
    fontWeight: '500',
    marginBottom: 10,
  },
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 25,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  text: {
    marginLeft: 10,
  },
  text1: {
    color: '#1D293D',
    fontWeight: '500',
    fontSize: 16,
  },
  text2: {
    color: '#62748E',
    fontSize: 14,
    fontWeight: '500',
  },
})
