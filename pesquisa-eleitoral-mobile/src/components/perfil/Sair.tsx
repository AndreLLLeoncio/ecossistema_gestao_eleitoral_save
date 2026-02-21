import { View, StyleSheet, Text } from "react-native"
import Feather from '@expo/vector-icons/Feather';

export function Sair() {
  return (
    <View style={styles.full}>
      <View style={styles.container}>
        <Feather name="log-out" size={24} color="#E7000B" />
        <Text style={styles.text}>Sair da Conta</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  container: {
    flexDirection: 'row',
    alignItems: "center",
    gap: 8,
  },
  text: {
    color: '#E7000B',
    fontSize: 14,
  },
})
