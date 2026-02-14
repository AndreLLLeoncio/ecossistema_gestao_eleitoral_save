import { StyleSheet, View, Text } from 'react-native'
import { BottomBar } from '@/src/components/home/BottomBar'
import { Navbar } from '@/src/components/Navbar'
import { Header } from '@/src/components/perfil/Header'
import { Dados } from '@/src/components/perfil/Dados'
import { Main } from '@/src/components/perfil/Main'
import { Sair } from '@/src/components/perfil/Sair'

export default function Perfil() {
  return (
    <View style={styles.screen}>
      <Navbar />
      <Header />
      <Dados />
      <Main />
      <Sair />
      <BottomBar />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F9FB',
    paddingBottom: 80,
  },
})
