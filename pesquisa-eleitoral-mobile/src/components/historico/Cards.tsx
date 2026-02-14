import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';

export function Cards() {
  return (
    <View style={styles.full}>
      <View style={styles.main}>

        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardText}>Total</Text>
              <Text style={styles.cardNumber}>5</Text>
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
              <Text style={styles.cardText}>Total</Text>
              <Text style={styles.cardNumber}>5</Text>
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
              <Text style={styles.cardText}>Total</Text>
              <Text style={styles.cardNumber}>5</Text>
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
