import { StyleSheet, Pressable, Text } from 'react-native'
import AntDesign from '@expo/vector-icons/AntDesign'
import { router } from 'expo-router'


export function NovaColeta() {
  return (
    <Pressable
      style={styles.main}
      onPress={() => router.push('/cidadao')}
      accessibilityRole="button"
      accessibilityLabel="Iniciar nova coleta">
      <AntDesign name="plus" size={24} color="#fff" />
      <Text style={styles.text}>Iniciar Nova Coleta</Text>
    </Pressable>
  )
}



const styles = StyleSheet.create({
  main: {
    width: '95%',
    height: 100,
    backgroundColor: '#00A53D',
    alignSelf: 'center',
    marginTop: 20,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  text: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
})

