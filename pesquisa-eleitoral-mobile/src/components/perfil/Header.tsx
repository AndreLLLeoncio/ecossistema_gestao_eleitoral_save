import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function Header() {
  return (
    <View style={styles.full}>
      <View style={styles.foto}></View>
      <Text style={styles.nome}>Admin</Text>
      <View style={styles.endereco}>
        <Feather name="map-pin" size={20} color="#F6339A" />
        <Text style={styles.enderecoTexto}>Morador do Centro</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 22,
    marginBottom: 30,
  },
  foto: {
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    borderWidth: 4,
    borderColor: '#2B7FFF',
  },
  nome: {
    color: '#0F172B',
    fontSize: 25,
  },
  endereco: {
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  enderecoTexto: {
    color: '#45556C',
    fontSize: 14,
  },
})
