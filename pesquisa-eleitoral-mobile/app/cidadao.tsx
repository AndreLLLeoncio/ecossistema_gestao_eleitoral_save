import { View, StyleSheet } from 'react-native'
import { Stack } from 'expo-router'
import Identificação from '../src/components/cidadao/Identificação'
import { Navbar } from '@/src/components/Navbar'
import { Progress } from '@/src/components/Progress'


export default function Cidadao() {
  return (
    <View style={styles.main}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar />
      <Progress currentStep={1} />
      <Identificação />
    </View>
  )
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
})
