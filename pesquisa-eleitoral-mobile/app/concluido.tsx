import { Pressable, StyleSheet, View, Text } from 'react-native'
import { Stack, router } from 'expo-router'
import { Navbar } from '@/src/components/Navbar'
import Feather from '@expo/vector-icons/Feather';
// import Ionicons from '@expo/vector-icons/Ionicons';


export default function ConcluidoScreen() {
	return (
		<View style={styles.screen}>
      <Navbar/>
      <View style={styles.main}>
        <View style={styles.content}>
          <View style={styles.icon}>
            <Feather name="check-circle" size={80} color="#00A53D" />
          </View>
          <View style={styles.text}>
            <Text style={styles.text1}>Pesquisa Concluída!</Text>
            <Text style={styles.text2}>Continue coletando para atingir sua meta!</Text>
          </View>
          <View style={styles.actions}>
            <Pressable style={styles.primaryButton} onPress={() => router.replace('/cidadao')}>
              {/* <Ionicons name="reload" size={27} color="#fff" /> */}
              <Text style={styles.primaryButtonText}>Cadastrar Próximo</Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={() => router.replace('/home')}>
              <Feather name="home" size={24} color="black" />
              <Text style={styles.secondaryButtonText}>Voltar ao Início</Text>
            </Pressable>
          </View>
        </View>
      </View>
		</View>
	)
}

const styles = StyleSheet.create({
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
    marginTop: "30%",
    width: '75%',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#fff',
    paddingVertical: 20,
    borderColor: '#E1E8F0',
  },
  icon: {
    width: "25%",
    aspectRatio: 1,
    backgroundColor: '#DBFBE6',
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    alignItems: 'center',
  },
  text1: {
    fontSize: 30,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 8,
  },
  text2: {
    color: '#45556C',
    fontSize: 20,
  },
  actions: {
    flexDirection: 'column',
    gap: 30,
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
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
    paddingVertical: 22,
    borderRadius: 20,
    width: '80%',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 20,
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
    fontSize: 16,
    fontWeight: '600',
  },
})
