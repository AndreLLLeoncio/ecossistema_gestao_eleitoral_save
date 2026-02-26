import { View, StyleSheet, ScrollView } from 'react-native'
import { Navbar } from '@/src/components/Navbar'
import { Nav } from '@/src/components/home/Nav';
import { Meta } from '@/src/components/home/Meta';
import { NovaColeta } from '@/src/components/home/NovaColeta';
import { Status } from '@/src/components/home/Status';
import { Dica } from '@/src/components/home/Dica';
import { BottomBar } from '@/src/components/BottomBar';

export default function Home() {
  return (
    <View style={styles.screen}>
      <Navbar />
      <View style={styles.scrollWrapper}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Nav />
          <Meta />
          <NovaColeta />
          <Status />
          <Dica />
        </ScrollView>
      </View>
      <BottomBar />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
  scrollWrapper: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 150,
  },
})
