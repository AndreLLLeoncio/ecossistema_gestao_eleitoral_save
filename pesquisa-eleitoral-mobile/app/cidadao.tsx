import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'
import { router, useFocusEffect } from 'expo-router'

import { ThemedText } from '../src/components/ThemedText'
import { ThemedView } from '../src/components/ThemedView'
import {
  criarEntrevistado,
  listarEntrevistados,
} from '../src/services/api'
import { getSession } from '../src/stores/session'

type Opcao = 'anonimo' | 'existente' | 'novo'

export default function CidadaoScreen() {
  const session = getSession()

  const [opcao, setOpcao] = useState<Opcao>('anonimo')
  const [entrevistados, setEntrevistados] = useState<Array<{ id: number; nome: string; email: string }>>([])
  const [selecionadoId, setSelecionadoId] = useState<number | null>(null)
  const [novoNome, setNovoNome] = useState('')
  const [novoEmail, setNovoEmail] = useState('')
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

      router.push({ pathname: '/questionario', params: { usuarioId: String(usuarioId) } })
    } catch (err: any) {
      setError(err.message || 'Erro ao processar cidadão')
    } finally {
      setSaving(false)
    }
  }

  if (!session) return null

  return (
    <ThemedView style={styles.screen}>
      <Pressable style={styles.syncButton} onPress={() => router.push('/sincronizar')}>
        <ThemedText style={styles.syncButtonText}>Sincronizar</ThemedText>
      </Pressable>
      
      {/* <View style={styles.header}>
        <ThemedText type="title">Selecionar Cidadão</ThemedText>
        <ThemedText style={styles.subtitle}>Escolha como vincular o entrevistado para iniciar a entrevista.</ThemedText>
      </View> */}

      {loading && <ActivityIndicator size="large" color="#0a7ea4" />}
      {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}

      {!loading && (
        <View style={styles.card}>
          <ThemedText type="defaultSemiBold">Tipo de cidadão</ThemedText>

          <View style={styles.options}>
            {[
              { key: 'anonimo', label: 'Cidadão anônimo' },
              { key: 'existente', label: 'Cidadão existente' },
              { key: 'novo', label: 'Novo cidadão' },
            ].map((opt) => (
              <Pressable
                key={opt.key}
                style={[styles.option, opcao === opt.key && styles.optionActive]}
                onPress={() => setOpcao(opt.key as Opcao)}>
                <ThemedText style={opcao === opt.key ? styles.optionTextActive : undefined}>
                  {opt.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>

          {opcao === 'existente' && (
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
          )}

          {opcao === 'novo' && (
            <View style={styles.section}>
              <ThemedText style={styles.sectionTitle}>Novo cidadão</ThemedText>
              <TextInput
                placeholder="Nome completo"
                value={novoNome}
                onChangeText={setNovoNome}
                style={styles.input}
              />
              <TextInput
                placeholder="Email"
                value={novoEmail}
                onChangeText={setNovoEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
              <TextInput
                placeholder="Idade (opcional)"
                value={novoIdade}
                onChangeText={setNovoIdade}
                keyboardType="number-pad"
                style={styles.input}
              />
              <TextInput
                placeholder="Endereço (opcional)"
                value={novoEndereco}
                onChangeText={setNovoEndereco}
                style={styles.input}
              />
            </View>
          )}

          <Pressable style={styles.button} onPress={handleConfirmar} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.buttonText}>Próxima</ThemedText>}
          </Pressable>
        </View>
      )}
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  header: {
    gap: 4,
  },
  syncButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  subtitle: {
    color: '#6b7280',
  },
  card: {
    gap: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontWeight: '600',
  },
  options: {
    flexDirection: 'column',
    gap: 8,
  },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  optionActive: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e0f2fe',
  },
  optionTextActive: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  cardMini: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    width: 220,
    gap: 4,
  },
  muted: {
    color: '#6b7280',
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  button: {
    height: 50,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  error: {
    color: '#dc2626',
  },
})
