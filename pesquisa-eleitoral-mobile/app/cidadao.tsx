import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { Stack } from 'expo-router'
import Identificação from '../src/components/cidadao/Identificação'
import { Navbar } from '@/src/components/Navbar'
import { Progress } from '@/src/components/Progress'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export default function Cidadao() {
  const insets = useSafeAreaInsets()

  return (
    <View style={styles.main}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar />
      <Progress currentStep={1} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}  // <-- igual ao login
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 20 }}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}  // <-- igual ao login
        >
          <Identificação />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: '#F8F9FB',
  },
})