import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native'
import { router, useFocusEffect } from 'expo-router'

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
  const session = getSession()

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

  useEffect(() => {
    if (!session) {
      router.replace('/login')
      return
    }
  }, [session])

  useEffect(() => {
    if (!session) {
      router.replace('/login')
      return
    }

    let mounted = true
    const load = async () => {
      try {
        setError(null)
        const es = await listarEntrevistados()
        if (!mounted) return
        // Garante que email nunca será undefined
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
    if (!session) {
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
      // Sempre usar o questionário de teste local (id 100)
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

  if (!session) return null

  return (
    <ThemedView style={styles.main}>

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
                style={[
                  styles.input,
                  emailJaExiste && styles.inputError
                ]}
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
            {saving ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.buttonText}>Iniciar Entrevista</ThemedText>}
            <Feather name="arrow-right" size={24} color="#fff" />
          </Pressable>
        </View>
      )}
    </ThemedView>
  )
}

