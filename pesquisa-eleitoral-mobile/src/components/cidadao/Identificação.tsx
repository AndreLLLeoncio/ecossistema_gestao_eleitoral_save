import { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'
import {
  criarEntrevistado,
  listarEntrevistados,
  iniciarEntrevista,
  verificarEmailExistente,
} from '../../services/api'
import { getSession } from '../../stores/session'
import { getCurrentLocation } from '../../utils/geolocation'
import Feather from '@expo/vector-icons/Feather'
import { styles } from './Identificação.styles'
import Tipo, { Opcao } from './Tipo'

export default function Identificação() {
  const scrollRef = useRef<ScrollView>(null)
  const emailY = useRef(0)
  const telefoneY = useRef(0)
  const nomeY = useRef(0)
  const insets = useSafeAreaInsets()
  const scrollToField = (y: number) => {
  setTimeout(() => {
    scrollRef.current?.scrollTo({ y: y - 100, animated: true })
  }, 300)
}

  const [session, setSession] = useState<any | undefined>(undefined)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [opcao, setOpcao] = useState<Opcao>('anonimo')
  const [entrevistados, setEntrevistados] = useState<Array<{ id: number; nome: string; email: string }>>([])
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null)
  const [novoNome, setNovoNome] = useState('')
  const [novoEmail, setNovoEmail] = useState('')
  const [novoTelefone, setNovoTelefone] = useState('')
  const [novoIdade, setNovoIdade] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verificandoEmail, setVerificandoEmail] = useState(false)
  const [emailJaExiste, setEmailJaExiste] = useState(false)
  const [usuarioExistente, setUsuarioExistente] = useState<any>(null)

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true })
    }, 300)
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      const sess = await getSession()
      if (!mounted) return;
      setSession((prev: any | undefined) => (prev === undefined ? (sess ?? null) : prev))
      setSessionLoading(false)
    })()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!sessionLoading && session === null) {
      router.replace('/login')
    }
  }, [session, sessionLoading])

  useEffect(() => {
    if (sessionLoading) return;
    if (session === null) {
      router.replace('/login')
      return
    }

    let mounted = true
    const load = async () => {
      try {
        setError(null)
        const es = await listarEntrevistados()
        if (!mounted) return
        setEntrevistados(
          es.map((u: any) => ({
            id: u.id,
            nome: u.nome,
            email: u.email || ''
          }))
        )
      } catch (err: any) {
        if (!mounted) return
        setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [session])

  useEffect(() => {
    if (opcao !== 'novo' || !novoEmail || novoEmail.length < 3) {
      setEmailJaExiste(false)
      setUsuarioExistente(null)
      return
    }

    const verificarEmail = async () => {
      setVerificandoEmail(true)
      try {
        const resultado = await verificarEmailExistente(novoEmail)
        setEmailJaExiste(resultado.existe)
        setUsuarioExistente(resultado.usuario || null)
      } catch (err) {
        console.log('Erro ao verificar email:', err)
      } finally {
        setVerificandoEmail(false)
      }
    }

    const timeoutId = setTimeout(verificarEmail, 800)
    return () => clearTimeout(timeoutId)
  }, [novoEmail, opcao])

  const handleConfirmar = async () => {
    if (sessionLoading) return;
    if (session === null) {
      router.replace('/login')
      return
    }

    try {
      setSaving(true)
      setError(null)
      let usuarioId: number | null = null

      if (opcao === 'anonimo') {
        usuarioId = 17
      }

      if (opcao === 'existente') {
        if (!selecionadoId) {
          setError('Selecione um cidadão existente')
          setSaving(false)
          return
        }
        usuarioId = selecionadoId
      }

      if (opcao === 'novo') {
        if (!novoNome || !novoEmail) {
          setError('Informe nome e email do novo cidadão')
          setSaving(false)
          return
        }
        if (emailJaExiste) {
          setError(`Email já cadastrado para ${usuarioExistente?.nome || 'outro usuário'}`)
          setSaving(false)
          return
        }
        const idadeNum = novoIdade ? parseInt(novoIdade, 10) : undefined
        const criado = await criarEntrevistado({
          nome: novoNome,
          email: novoEmail,
          telefone: novoTelefone || undefined,
          idade: Number.isNaN(idadeNum) ? undefined : idadeNum,
        })
        usuarioId = criado.usuario.id
      }

      if (!usuarioId) {
        setError('Não foi possível determinar o cidadão')
        setSaving(false)
        return
      }

      const location = await getCurrentLocation()
      const entrevista = await iniciarEntrevista({
        questionarioId: 100,
        usuarioId,
        pesquisadorId: session.user.id,
        latitude: location?.latitude,
        longitude: location?.longitude,
      })

      router.push({ pathname: '/responder/[id]', params: { id: String(entrevista.id) } })
    } catch (err: any) {
      setError(err.message || 'Erro ao processar cidadão')
    } finally {
      setSaving(false)
    }
  }

  if (session === undefined) {
    return (
      <ThemedView style={styles.main}>
        <ActivityIndicator size="large" color="#0a7ea4" />
      </ThemedView>
    )
  }
  if (session === null) return null

  return (
    <ThemedView style={styles.main}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 20 }}
          keyboardShouldPersistTaps="handled"
        >
          {loading && <ActivityIndicator size="large" color="#0a7ea4" />}
          {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}

          {!loading && (
            <View style={styles.card}>
              <Tipo opcao={opcao} onChange={setOpcao} />

              {opcao === 'novo' && (
                <View style={styles.section}>
                  <View style={styles.fieldLabelRow}>
                    <ThemedText style={styles.fieldLabel}>Nome completo</ThemedText>
                    <Text style={styles.fieldRequired}>*</Text>
                  </View>
                  <TextInput
                    placeholder="Digite o nome completo"
                    value={novoNome}
                    onChangeText={setNovoNome}
                    style={styles.input}
                    onLayout={(e) => { nomeY.current = e.nativeEvent.layout.y }}
                    onFocus={() => scrollToField(nomeY.current)}
                  />

                  <View style={styles.fieldLabelRow}>
                    <ThemedText style={styles.fieldLabel}>Telefone</ThemedText>
                    <Text style={styles.fieldRequired}>*</Text>
                  </View>
                  <TextInput
                    placeholder="(11) 98765-4321"
                    value={novoTelefone}
                    onChangeText={setNovoTelefone}
                    keyboardType="phone-pad"
                    style={styles.input}
                    onLayout={(e) => { telefoneY.current = e.nativeEvent.layout.y }}
                    onFocus={() => scrollToField(telefoneY.current)}
                  />

                  <View style={styles.fieldLabelRow}>
                    <ThemedText style={styles.fieldLabel}>Email</ThemedText>
                    <Text style={styles.fieldRequired}>*</Text>
                  </View>
                  <TextInput
                    placeholder="email@exemplo.com"
                    value={novoEmail}
                    onChangeText={setNovoEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={[styles.input, emailJaExiste && styles.inputError]}
                    onLayout={(e) => { emailY.current = e.nativeEvent.layout.y }}
                    onFocus={() => scrollToField(emailY.current)}
                  />

                  {verificandoEmail && (
                    <View style={styles.emailVerificacao}>
                      <ActivityIndicator size="small" color="#166BCA" />
                      <Text style={styles.emailVerificacaoTexto}>Verificando email...</Text>
                    </View>
                  )}
                  {!verificandoEmail && emailJaExiste && usuarioExistente && (
                    <View style={styles.emailExistente}>
                      <Feather name="alert-circle" size={18} color="#dc2626" />
                      <Text style={styles.emailExistenteTexto}>
                        Email já cadastrado para {usuarioExistente.nome}
                      </Text>
                    </View>
                  )}
                  {!verificandoEmail && novoEmail.length > 3 && !emailJaExiste && (
                    <View style={styles.emailDisponivel}>
                      <Feather name="check-circle" size={18} color="#16a34a" />
                      <Text style={styles.emailDisponivelTexto}>Email disponível</Text>
                    </View>
                  )}
                </View>
              )}

              {opcao === 'anonimo' && (
                <View style={styles.sectionAnonimo}>
                  <Feather name="user-x" size={50} color="#99A1AF" />
                  <Text style={styles.anonimoText1}>Modo anônimo selecionado</Text>
                  <Text style={styles.anonimoText2}>Nenhum dado pessoal será coletado</Text>
                </View>
              )}

              <Pressable style={styles.button} onPress={handleConfirmar} disabled={saving}>
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={styles.buttonText}>Iniciar Entrevista</ThemedText>
                )}
                <Feather name="arrow-right" size={24} color="#fff" />
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  )
}