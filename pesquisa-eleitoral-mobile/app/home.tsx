import { View, StyleSheet } from 'react-native'
import { Navbar } from '@/src/components/Navbar'
import { Nav } from '@/src/components/home/Nav';
import { Meta } from '@/src/components/home/Meta';
import { NovaColeta } from '@/src/components/home/NovaColeta';
import { Status } from '@/src/components/home/Status';
import { Dica } from '@/src/components/home/Dica';
import { BottomBar } from '@/src/components/home/BottomBar';

export default function Home() {
  return (
    <View style={styles.screen}>
      <Navbar />
      <Nav />
      <Meta />
      <NovaColeta />
      <Status />
      <Dica />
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
