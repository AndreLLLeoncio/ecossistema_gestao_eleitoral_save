import { useState } from 'react'
import { StyleSheet, View, Text } from 'react-native'
import { BottomBar } from '@/src/components/home/BottomBar'
import { Navbar } from '@/src/components/Navbar'
import { Header, type FiltroHistorico } from '@/src/components/historico/Header'
import { Cards } from '@/src/components/historico/Cards'
import { Lista } from '@/src/components/historico/Lista'

export default function Historico() {
  const [filtro, setFiltro] = useState<FiltroHistorico>('todos')

  return (
    <View style={styles.screen}>
      <Navbar />
      <Header filtro={filtro} onFiltroChange={setFiltro} />
      <Cards />
      <Lista filtro={filtro} />
      <BottomBar />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
})
