import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function Lista() {
  return (
      <View style={styles.main}>
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View style={styles.text}>
              <Text style={styles.cardText1}>Ana Paula Silva</Text>
              <View style={styles.info}>
                <Feather name="calendar" size={11} color="#62748E" />
                <Text style={styles.cardText2}>12/12/2023</Text>
                <Feather name="clock" size={11} color="#62748E" />
                <Text style={styles.cardText2}>14:30</Text>
                <Text style={styles.cardText2}>3/3 perguntas</Text>
              </View>
            </View>
            <View style={styles.status}>
              <Text style={styles.statusText}>Completo</Text>
            </View>
          </View>
          <View style={styles.statusLine}></View>
        </View>
      </View>
  )
}

const styles = StyleSheet.create({
  main: {
    width: '100%',
    alignItems: 'center',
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
    alignItems: 'center',
  },
  text: {
    gap: 10,
  },
  cardText1: {
    color: '#1D293D',
    fontSize: 20,
    fontWeight: '700',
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
    backgroundColor: '#DCFCE7',
    borderRadius: 15,
    marginLeft: 'auto',
    paddingHorizontal: 15,
    paddingVertical: 7,
  },
  statusText: {
    color: '#22C55E',
    fontSize: 15,
  },
  statusLine: {
    width: "95%",
    height: 10,
    backgroundColor: '#22C55E',
    borderRadius: 99,
    alignSelf: 'center',
  },
})
