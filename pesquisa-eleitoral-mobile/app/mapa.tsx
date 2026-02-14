import { StyleSheet, View, Text } from 'react-native'
import { BottomBar } from '@/src/components/home/BottomBar'
import { Navbar } from '@/src/components/Navbar'
import { MapaComponent } from '@/src/components/mapa/MapaComponent'
import { ColetasRecentesComponent } from '@/src/components/mapa/ColetasRecentes'

export default function Mapa() {
  return (
    <View style={styles.screen}>
      <Navbar />
      <MapaComponent />
      <ColetasRecentesComponent />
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
