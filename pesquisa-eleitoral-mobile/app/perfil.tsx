import { StyleSheet, View, Text, ScrollView } from 'react-native'
import { BottomBar } from '@/src/components/BottomBar'
import { Navbar } from '@/src/components/Navbar'
import { Header } from '@/src/components/perfil/Header'
import { Dados } from '@/src/components/perfil/Dados'
import { Main } from '@/src/components/perfil/Main'
import { Sair } from '@/src/components/perfil/Sair'

export default function Perfil() {
  return (
    <View style={styles.screen}>
      <Navbar />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Header />
        {/* <Dados /> */}
        <Main />
        <Sair />
      </ScrollView>
      <BottomBar />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
})
