import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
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
  const [novoEndereco, setNovoEndereco] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
        setEntrevistados(es)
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
        // Usar o usuário anônimo pré-definido (ID 17)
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
        const idadeNum = novoIdade ? parseInt(novoIdade, 10) : undefined
        const criado = await criarEntrevistado({
          nome: novoNome,
          email: novoEmail,
          telefone: novoTelefone || undefined,
          idade: Number.isNaN(idadeNum) ? undefined : idadeNum,
          endereco: novoEndereco || undefined,
        })
        usuarioId = criado.usuario.id
      }

      if (!usuarioId) {
        setError('Não foi possível determinar o cidadão')
        setSaving(false)
        return
      }

      // Capturar localização e criar entrevista diretamente com questionário ID 4
      const location = await getCurrentLocation()
      const entrevista = await iniciarEntrevista({
        questionarioId: 4,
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
      {/* <Pressable style={styles.syncButton} onPress={() => router.push('/sincronizar')}>
        <ThemedText style={styles.syncButtonText}>Sincronizar</ThemedText>
      </Pressable> */}
      
      {/* <View style={styles.header}>
        <ThemedText type="title">Selecionar Cidadão</ThemedText>
        <ThemedText style={styles.subtitle}>Escolha como vincular o entrevistado para iniciar a entrevista.</ThemedText>
      </View> */}

      {loading && <ActivityIndicator size="large" color="#0a7ea4" />}
      {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}

      {!loading && (
        <View style={styles.card}>
          {/* <ThemedText type="defaultSemiBold">Tipo de cidadão</ThemedText> */}
          <Tipo opcao={opcao} onChange={setOpcao} />

          {/* {opcao === 'existente' && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>Selecione um cidadão</ThemedText>
              <FlatList
                data={entrevistados}
                keyExtractor={(item) => String(item.id)}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10 }}
                ListEmptyComponent={<ThemedText>Nenhum cidadão cadastrado.</ThemedText>}
                renderItem={({ item }) => {
                  const active = selecionadoId === item.id
                  return (
                    <Pressable
                      style={[styles.cardMini, active && styles.optionActive]}
                      onPress={() => setSelecionadoId(item.id)}>
                      <ThemedText style={active ? styles.optionTextActive : undefined}>{item.nome}</ThemedText>
                      <ThemedText style={styles.muted}>{item.email}</ThemedText>
                    </Pressable>
                  )
                }}
              />
            </View>
          )} */}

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
              <ThemedText style={styles.fieldLabel}>Email (opcional)</ThemedText>
              <TextInput
                placeholder="email@exemplo.com"
                value={novoEmail}
                onChangeText={setNovoEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />

              {/* <ThemedText style={styles.fieldLabel}>Idade</ThemedText>
              <TextInput
                placeholder="Idade (opcional)"
                value={novoIdade}
                onChangeText={setNovoIdade}
                keyboardType="number-pad"
                style={styles.input}
              /> */}
              {/* <ThemedText style={styles.fieldLabel}>Endereço</ThemedText>
              <TextInput
                placeholder="Endereço (opcional)"
                value={novoEndereco}
                onChangeText={setNovoEndereco}
                style={styles.input}
              /> */}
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

