import { View, StyleSheet, Text, Pressable, Alert } from "react-native"
import { useRouter } from "expo-router"
import Feather from '@expo/vector-icons/Feather'
import { clearSession } from "../../stores/session"

export function Sair() {
  const router = useRouter()

  const handleLogout = () => {
    Alert.alert(
      'Sair da Conta',
      'Deseja realmente sair?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => {
            clearSession()
            router.replace('/login')
          },
        },
      ]
    )
  }

  return (
    <View style={styles.full}>
      <Pressable 
        style={({ pressed }) => [
          styles.container,
          pressed && { opacity: 0.7, backgroundColor: '#FEE2E2' }
        ]} 
        onPress={handleLogout}
        android_ripple={{ color: '#FEE2E2' }}
      >
        <Feather name="log-out" size={24} color="#E7000B" />
        <Text style={styles.text}>Sair da Conta</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 80,
  },
  container: {
    flexDirection: 'row',
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  text: {
    color: '#E7000B',
    fontSize: 14,
    fontWeight: '500',
  },
})
