import AsyncStorage from '@react-native-async-storage/async-storage';
import * as React from 'react';
import { useState } from 'react'
import { Checkbox } from 'react-native-paper';
import AntDesign from '@expo/vector-icons/AntDesign';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  Text,
  Image,
  ScrollView
} from 'react-native'
import { router } from 'expo-router'
import { ThemedText } from '../../src/components/ThemedText'
import { loginApi, setAuthToken } from '../../src/services/api'
import { loginApiLocal } from '../../src/services/api/auth.local'
import { getIsOnline } from '../../src/services/sync'
import { setSession, getSession } from '../../src/stores/session'

export function LoginForm() {

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checked, setChecked] = React.useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const handleLogin = async () => {
    setError(null)
    if (!email || !senha) {
      setError('Preencha email e senha')
      return
    }

    try {
      setLoading(true)
      // Sempre usa login local, ignorando servidor
      const data = await loginApiLocal(email, senha)
      // Buscar profileImage diretamente do AsyncStorage, se existir
      let profileImage: string | undefined = undefined;
      try {
        const sessionStr = await AsyncStorage.getItem('session');
        if (sessionStr) {
          const session = JSON.parse(sessionStr);
          // Checa se existe a propriedade profileImage antes de acessar
          if (session?.user && typeof session.user === 'object' && 'profileImage' in session.user) {
            profileImage = (session.user as { profileImage?: string }).profileImage;
          }
        }
      } catch (e) {
        console.log('[LoginForm] Erro ao buscar session do AsyncStorage:', e);
      }
      console.log('[LoginForm] Dados do login:', data.usuario);
      // Usa optional chaining e type assertion para evitar erro de tipo
      const usuarioProfileImage = (data.usuario as { profileImage?: string })?.profileImage;
      console.log('[LoginForm] profileImage do AsyncStorage:', profileImage, '| profileImage do login:', usuarioProfileImage);
      await setSession(
        { ...data.usuario, profileImage: profileImage ?? usuarioProfileImage ?? undefined },
        data.token
      );
      console.log('[LoginForm] Sessão salva com:', { ...data.usuario, profileImage: profileImage ?? usuarioProfileImage ?? undefined }, data.token);
      setAuthToken(data.token)
      Alert.alert('Sucesso', `Bem-vindo, ${data.usuario.nome}`)
      router.replace('/home')
    } catch (err: any) {
      setError(err.message || 'Falha no login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.center}>

      <View style={styles.textContainer}>
        <Text style={styles.textMain}>Login</Text>
        <Text style={styles.textSecond}>Entre para começar a utilizar o aplicativo.</Text>
      </View>

      <View style={styles.card}>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          placeholder="Digite seu email"
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Senha</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Digite sua senha"
            secureTextEntry={!showPassword}
            value={senha}
            onChangeText={setSenha}
            style={styles.passwordInput}
          />
          <Pressable 
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <AntDesign 
              name={showPassword ? "eye" : "eye-invisible"} 
              size={20} 
              color="#595959" 
            />
          </Pressable>
        </View>
      </View>

      {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}


      {/* <View style={styles.linhaCheckbox}>
        <Checkbox
        status={checked ? 'checked' : 'unchecked'}
        color="#166BCA"
        onPress={() => {
          setChecked(!checked);
        }}
        />
        <Text style={styles.lembre}>Lembre-se de mim</Text>
        <Text style={styles.esqueceu}>Esqueci minha senha</Text>
      </View> */}


      <Pressable style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ThemedText style={styles.buttonText}>Entrar</ThemedText>
        )}
      </Pressable>
      {/* <Pressable style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <View style={styles.googleContent}>
            <Image
              source={require('../../assets/google-logo.png')}
              style={styles.googleLogo}
            />
            <ThemedText style={styles.buttonText}>Entrar com o Google</ThemedText>
          </View>
        )}
      </Pressable> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: {
    flex: 1,
    marginTop: 20,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    alignContent: 'center',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    paddingVertical: 20,
    borderRadius: 14,
    width: '100%',
  },
  subtitle: {
    color: '#6b7280',
  },
  inputContainer: {
    width: '70%',
    gap: 6,
  },
  label: {
    color: 'black',
    marginBottom: 10,
    fontSize: 20,
    fontWeight: '400',
    alignSelf: 'flex-start',
  },
  input: {
    borderWidth: 2,
    borderColor: '#757575',
    borderRadius: 15,
    paddingHorizontal: 12,
    height: 60,
    width: '100%',
    fontSize: 16,
  },
  passwordContainer: {
    position: 'relative',
    width: '100%',
  },
  passwordInput: {
    borderWidth: 2,
    borderColor: '#757575',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingRight: 45,
    height: 60,
    width: '100%',
    fontSize: 16,
    color: '#000', // Garante que os pontinhos fiquem pretos
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    top: 18,
  },
  button: {
    height: 55,
    borderColor: '#166BCA',
    borderWidth: 2,
    borderRadius: 15,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    width: '50%',
  },
  buttonText: {
    color: '#166BCA',
    fontWeight: '600',
  },
  googleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  googleLogo: {
    width: 18,
    height: 18,
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 3,
    borderColor: '#d1d5db',
    height: 250,
  },
  textContainer: {
    flexDirection: 'column',
    textAlign: 'left',
    gap: 10,
    width: '70%',
    marginBottom: 35,
  },
  textMain: {
    color: '#166bca',
    fontSize: 50,
    fontWeight: '500',
  },
  textSecond: {
    color: '#5B5B5B',
    fontSize: 20,
    fontWeight: '500',
  },
  linhaCheckbox: {
    width: '70%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginBottom: 20,
    marginTop: 10,
  },
  lembre: {
    color: '#454444',
    fontSize: 16,
    fontWeight: '500',
  },
  esqueceu: {
    color: '#454444',
    fontSize: 16,
    fontWeight: '500',
    position: 'absolute',
    right: 0,
  },
})