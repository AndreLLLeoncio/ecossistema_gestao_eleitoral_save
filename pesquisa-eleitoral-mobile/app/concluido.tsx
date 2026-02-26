import { Pressable, StyleSheet, View, Text, useWindowDimensions } from 'react-native'
import { router } from 'expo-router'
import { Navbar } from '@/src/components/Navbar'
import Feather from '@expo/vector-icons/Feather';

export default function ConcluidoScreen() {
  const { width } = useWindowDimensions()
  const isSmall = width < 500
  const styles = createStyles(isSmall)

  return (
    <View style={styles.screen}>
      <Navbar/>
      <View style={styles.main}>
        <View style={styles.content}>
          <View style={styles.icon}>
            <Feather name="check-circle" size={isSmall ? 55 : 80} color="#00A53D" />
          </View>
          <View style={styles.text}>
            <Text style={styles.text1}>Pesquisa Concluída!</Text>
            <Text style={styles.text2}>Continue coletando para atingir sua meta!</Text>
          </View>
          <View style={styles.actions}>
            <Pressable style={styles.primaryButton} onPress={() => router.replace('/cidadao')}>
              <Text style={styles.primaryButtonText}>Cadastrar Próximo</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => router.replace('/home')}>
              <Feather name="home" size={isSmall ? 20 : 24} color="black" />
              <Text style={styles.secondaryButtonText}>Voltar ao Início</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  )
}

const createStyles = (isSmall: boolean) => StyleSheet.create({
  screen: {
    height: '100%',
  },
  main: {
    backgroundColor: '#F8F9FB',
    height: '100%',
    alignContent: 'center',
    alignItems: 'center',
  },
  content: {
    marginTop: isSmall ? '20%' : '30%',
    width: isSmall ? '90%' : '75%',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#fff',
    paddingVertical: isSmall ? 20 : 25,
    borderColor: '#E1E8F0',
  },
  icon: {
    width: isSmall ? 80 : 100,   // tamanho fixo em vez de % para evitar corte
    height: isSmall ? 80 : 100,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: isSmall ? 14 : 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    alignItems: 'center',
    paddingHorizontal: isSmall ? 16 : 0,  // evita text2 vazar nas bordas
  },
  text1: {
    fontSize: isSmall ? 22 : 30,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 8,
    textAlign: 'center',
  },
  text2: {
    color: '#45556C',
    fontSize: isSmall ? 14 : 20,
    textAlign: 'center',  // centraliza independente do tamanho
  },
  actions: {
    flexDirection: 'column',
    gap: isSmall ? 20 : 30,
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: isSmall ? 20 : 30,
    width: '100%',
  },
  primaryButton: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#166BCA',
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: isSmall ? 16 : 22,
    borderRadius: 20,
    width: '80%',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: isSmall ? 16 : 20,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    gap: 8,
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#314157',
    fontSize: isSmall ? 14 : 16,
    fontWeight: '600',
  },
})