import { View, StyleSheet, Text, Pressable, TextInput, Modal, ActivityIndicator, Alert, ScrollView } from "react-native"
import { useState, useEffect } from "react"
import Feather from '@expo/vector-icons/Feather'
import { getSession, setSession } from "../../stores/session"
import type { SessionUser } from "../../stores/session"
import { atualizarEntrevistado, obterUsuario } from "../../services/api"
import { saveUsuarioLocal } from "../../services/db"

export function Pessoais() {
  const [session, setSessionState] = useState<{ user: SessionUser; token: string } | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  const [nome, setNome] = useState('')
  const [cpf, setCpf] = useState('')
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')

  useEffect(() => {
    const carregarDados = async () => {
      const sess = await getSession()
      if (!sess?.user?.id) {
        setLoading(false)
        return
      }
      setSessionState(sess)
      try {
        const usuario = await obterUsuario(sess.user.id)
        if (!usuario) {
          setLoading(false)
          return
        }
        setNome(usuario.nome || '')
        setCpf(usuario.cpf || '')
        setEmail(usuario.email || '')
        setTelefone(usuario.telefone || '')

        await setSession(
          {
            ...sess.user,
            nome: usuario.nome || '',
            cpf: usuario.cpf || undefined,
            telefone: usuario.telefone || undefined,
            enderecoId: usuario.enderecoId,
            endereco: usuario.endereco
          },
          sess.token
        )
        setSessionState({
          user: {
            ...sess.user,
            nome: usuario.nome || '',
            cpf: usuario.cpf || undefined,
            telefone: usuario.telefone || undefined,
            enderecoId: usuario.enderecoId,
            endereco: usuario.endereco
          },
          token: sess.token
        })
      } catch (error) {
        if (error instanceof Error) {
          console.log('Erro ao carregar dados do usuário:', error.message)
        } else {
          console.log('Erro ao carregar dados do usuário:', error)
        }
      } finally {
        setLoading(false)
      }
    }
    carregarDados()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      if (!session?.user?.id) {
        Alert.alert('Erro', 'Usuário não identificado')
        setSaving(false)
        return
      }

      const response = await atualizarEntrevistado(session.user.id, {
        nome,
        cpf: cpf || undefined,
        telefone: telefone || undefined,
      })

      // Salva o usuário atualizado no SQLite local
      await saveUsuarioLocal({
        ...session.user,
        nome: response.nome || '',
        cpf: response.cpf || undefined,
        telefone: response.telefone || undefined,
      })

      await setSession(
        {
          ...session.user,
          nome: response.nome || '',
          cpf: response.cpf || undefined,
          telefone: response.telefone || undefined,
        },
        session.token
      )
      // Recarrega a sessão do AsyncStorage para garantir persistência
      const sessReloaded = await getSession()
      setSessionState(sessReloaded)

      setEditMode(false)
    } catch (error) {
      if (error instanceof Error) {
        Alert.alert('Erro', error.message)
      } else {
        Alert.alert('Erro', 'Erro ao atualizar dados')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#166BCA" />
      </View>
    )
  }

  return (
    <View style={styles.full}>
      <View style={styles.main}>

        <View style={styles.block}>
          <Text style={styles.text1}>NOME COMPLETO</Text>
          <Text style={styles.text2}>{nome || 'Não informado'}</Text>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>CPF</Text>
            <Text style={styles.text2}>{cpf || 'Não informado'}</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.text1}>DATA DE NASCIMENTO</Text>
            <Text style={styles.text2}>01/01/2000</Text>
          </View>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>E-MAIL</Text>
            <Text style={styles.text2}>{email || 'Não informado'}</Text>
          </View>

          <View style={styles.block}>
            <Text style={styles.text1}>CELULAR</Text>
            <Text style={styles.text2}>{telefone || 'Não informado'}</Text>
          </View>
        </View>

        <Pressable style={styles.edit} onPress={() => setEditMode(true)}>
          <Feather name="edit-2" size={16} color="#166BCA" />
          <Text style={styles.textEdit}>Editar Dados</Text>
        </Pressable>

      </View>

      <Modal
        visible={editMode}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditMode(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Editar Dados Pessoais</Text>
              <Pressable onPress={() => setEditMode(false)}>
                <Feather name="x" size={24} color="#1D293D" />
              </Pressable>
            </View>

            <ScrollView
              style={styles.scrollContainer}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Nome Completo</Text>
                  <TextInput
                    style={styles.input}
                    value={nome}
                    onChangeText={setNome}
                    placeholder="Digite seu nome completo"
                  />
                </View>

                <View style={styles.inputRow}>
                  <View style={[styles.inputGroup, { flex: 1 }]}> 
                    <Text style={styles.label}>CPF</Text>
                    <TextInput
                      style={styles.input}
                      value={cpf}
                      onChangeText={setCpf}
                      placeholder="000.000.000-00"
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1 }]}> 
                    <Text style={styles.label}>Celular</Text>
                    <TextInput
                      style={styles.input}
                      value={telefone}
                      onChangeText={setTelefone}
                      placeholder="(00) 00000-0000"
                      keyboardType="phone-pad"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>E-mail</Text>
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="seu@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <Pressable 
                style={[styles.button, styles.buttonCancel]} 
                onPress={() => setEditMode(false)}
                disabled={saving}
              >
                <Text style={styles.buttonTextCancel}>Cancelar</Text>
              </Pressable>
              <Pressable 
                style={[styles.button, styles.buttonSave]} 
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonTextSave}>Salvar</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    borderTopWidth: 2,
    borderColor: '#E2E8F0',
    width: '100%',
    alignItems: 'center',
  },
  scrollContainer: {
    flexShrink: 1,
  },
  main: {
    width: '90%',
    paddingVertical: 25,
    gap: 20,
  },
  text1: {
    color: '#62748E',
    fontWeight: '500',
    fontSize: 12,
  },
  text2: {
    color: '#1D293D',
    fontWeight: '500',
    fontSize: 15,
  },
  line: {
    flexDirection: 'row',
  },
  block: {
    width: '50%',
    gap: 10,
  },
  edit: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },  
  textEdit: {
    color: '#166BCA',
    fontWeight: '500',
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1D293D',
  },
  formContainer: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#314157',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CAD5E2',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 50,
    fontSize: 15,
    backgroundColor: '#fff',
    color: '#1D293D',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonCancel: {
    backgroundColor: '#F1F3F5',
  },
  buttonSave: {
    backgroundColor: '#166BCA',
  },
  buttonTextCancel: {
    color: '#495565',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonTextSave: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
})
