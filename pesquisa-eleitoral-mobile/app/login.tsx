import { MaterialCommunityIcons } from '@expo/vector-icons'

import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
  Image,
} from 'react-native'
import { ThemedView } from '../src/components/ThemedView'
import { Navbar } from '../src/components/Navbar'
import { LoginForm } from '../src/components/LoginForm'

export default function Login() {

  return (
    <ThemedView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}>
        <Navbar/>


        <View style={styles.content}>
          {/* <MaterialCommunityIcons name="database-search-outline" size={50} color="#166bca" />
          <View style={styles.textContainer}>
            <Text style={styles.text}>ECOSSISTEMA</Text>
            <Text style={styles.text}>GESTÃO ELEITORAL</Text>
          </View> */}
          <Image source={require('../assets/logo-login.png')} style={{ width: "30%" }} resizeMode="contain" />
        </View>

        <LoginForm />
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
    gap: 6,
    height: 250,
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