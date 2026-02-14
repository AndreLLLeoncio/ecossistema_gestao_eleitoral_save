import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function Dados() {
  return (
    <View style={styles.full}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Feather name="award" size={24} color="#D08700" />
          <Text style={styles.text}>Nível Prata</Text>
        </View>
        <View style={styles.card}>
          <Feather name="check-circle" size={24} color="#00A63E" />
          <Text style={styles.text}>12 Feitas</Text>
        </View>
        <View style={styles.card}>
          <Feather name="calendar" size={24} color="#166BCA" />
          <Text style={styles.text}>Desde 2025</Text>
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
    marginBottom: 32,
  },
  container: {
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    width: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    gap: 8,
    paddingVertical: 20,
  },
  text: {
    color: '#1D293D',
    fontSize: 14,
  },

})
