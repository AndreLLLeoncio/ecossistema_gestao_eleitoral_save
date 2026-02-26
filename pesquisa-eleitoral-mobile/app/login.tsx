import { MaterialCommunityIcons } from '@expo/vector-icons'

import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
  Image,
  ScrollView,
} from 'react-native'
import { ThemedView } from '../src/components/ThemedView'
import { Navbar } from '../src/components/Navbar'
import { LoginForm } from '../src/components/LoginForm'
import { useEffect } from 'react'
import { popularDadosTeste } from '../src/utils/popularTeste'
import { criarQuestionarioTeste10Questoes } from '../src/utils/criarQuestionarioTeste'

export default function Login() {
  useEffect(() => {
    popularDadosTeste()
    criarQuestionarioTeste10Questoes()
  }, [])

  return (
    <ThemedView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <Navbar/>
          <View style={styles.content}>
            <Image source={require('../assets/logo-login.png')} style={{ width: "50%", height: 100 }} resizeMode="contain" />
          </View>
          <LoginForm />
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: "5%",
  },
  textContainer: {
    flexDirection: 'column',
    gap: 1,
  },
  text: {
    color: '#166bca',
    fontSize: 18,
    fontWeight: '700',
  },
})