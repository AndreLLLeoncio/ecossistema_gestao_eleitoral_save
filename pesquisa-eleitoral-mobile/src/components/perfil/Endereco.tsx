import { View, StyleSheet, Text, Pressable, TextInput, Modal, ActivityIndicator, Alert } from "react-native"
import { useState, useEffect } from "react"
import Feather from '@expo/vector-icons/Feather'
import { getSession, setSession } from "../../stores/session"
import { criarEndereco, atualizarEndereco, atualizarEntrevistado, obterUsuario } from "../../services/api"

export function Endereco() {
  const session = getSession()
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  
  const [logradouro, setLogradouro] = useState('')
  const [numero, setNumero] = useState('')
  const [complemento, setComplemento] = useState('')
  const [bairro, setBairro] = useState('')
  const [cidade, setCidade] = useState('')
  const [uf, setUf] = useState('')
  const [cep, setCep] = useState('')

  useEffect(() => {
    const carregarDados = async () => {
      if (!session?.user?.id) return
      
      try {
        const usuario = await obterUsuario(session.user.id)
        
        if (usuario.endereco) {
          setLogradouro(usuario.endereco.logradouro || '')
          setNumero(usuario.endereco.numero || '')
          setComplemento(usuario.endereco.complemento || '')
          setBairro(usuario.endereco.bairro || '')
          setCidade(usuario.endereco.cidade || '')
          setUf(usuario.endereco.uf || '')
          setCep(usuario.endereco.cep || '')
          
          setSession(
            {
              ...session.user,
              enderecoId: usuario.enderecoId,
              endereco: usuario.endereco
            },
            session.token
          )
        }
      } catch (error) {
        console.log('Erro ao carregar dados do endereço:', error)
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
        return
      }

      const enderecoData = {
        logradouro: logradouro || null,
        numero: numero || null,
        complemento: complemento || null,
        bairro: bairro || null,
        cidade: cidade || null,
        uf: uf || null,
        cep: cep || null,
      }

      let enderecoId = session.user.enderecoId
      let enderecoAtualizado

      if (enderecoId) {
        enderecoAtualizado = await atualizarEndereco(enderecoId, enderecoData)
      } else {
        const novoEndereco = await criarEndereco(enderecoData)
        enderecoId = novoEndereco.id
        enderecoAtualizado = novoEndereco
        
        await atualizarEntrevistado(session.user.id, {
          enderecoId: enderecoId
        })
      }

      setLogradouro(enderecoAtualizado.logradouro || '')
      setNumero(enderecoAtualizado.numero || '')
      setComplemento(enderecoAtualizado.complemento || '')
      setBairro(enderecoAtualizado.bairro || '')
      setCidade(enderecoAtualizado.cidade || '')
      setUf(enderecoAtualizado.uf || '')
      setCep(enderecoAtualizado.cep || '')

      setSession(
        {
          ...session.user,
          enderecoId: enderecoId,
          endereco: enderecoAtualizado
        },
        session.token
      )

      Alert.alert('Sucesso', 'Endereço atualizado com sucesso!')
      setEditMode(false)
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Erro ao atualizar endereço')
    } finally {
      setSaving(false)
    }
  }

  return (
    <View style={styles.full}>
      <View style={styles.main}>

        <View style={styles.block}>
          <Text style={styles.text1}>LOGRADOURO</Text>
          <Text style={styles.text2}>{logradouro || 'Não informado'}</Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.text1}>NÚMERO</Text>
          <Text style={styles.text2}>{numero || 'S/N'}</Text>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>COMPLEMENTO</Text>
            <Text style={styles.text2}>{complemento || '-'}</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.text1}>BAIRRO</Text>
            <Text style={styles.text2}>{bairro || 'Não informado'}</Text>
          </View>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>CIDADE / UF</Text>
            <Text style={styles.text2}>{cidade && uf ? `${cidade} - ${uf}` : 'Não informado'}</Text>
          </View>

          <View style={styles.block}>
            <Text style={styles.text1}>CEP</Text>
            <Text style={styles.text2}>{cep || 'Não informado'}</Text>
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
              <Text style={styles.modalTitle}>Editar Endereço</Text>
              <Pressable onPress={() => setEditMode(false)}>
                <Feather name="x" size={24} color="#1D293D" />
              </Pressable>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>CEP</Text>
                <TextInput
                  style={styles.input}
                  value={cep}
                  onChangeText={setCep}
                  placeholder="00000-000"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 3 }]}>
                  <Text style={styles.label}>Logradouro</Text>
                  <TextInput
                    style={styles.input}
                    value={logradouro}
                    onChangeText={setLogradouro}
                    placeholder="Rua, Avenida..."
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Número</Text>
                  <TextInput
                    style={styles.input}
                    value={numero}
                    onChangeText={setNumero}
                    placeholder="123"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Complemento</Text>
                <TextInput
                  style={styles.input}
                  value={complemento}
                  onChangeText={setComplemento}
                  placeholder="Apto, Bloco, etc (opcional)"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Bairro</Text>
                <TextInput
                  style={styles.input}
                  value={bairro}
                  onChangeText={setBairro}
                  placeholder="Nome do bairro"
                />
              </View>

              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 3 }]}>
                  <Text style={styles.label}>Cidade</Text>
                  <TextInput
                    style={styles.input}
                    value={cidade}
                    onChangeText={setCidade}
                    placeholder="Nome da cidade"
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.label}>UF</Text>
                  <TextInput
                    style={styles.input}
                    value={uf}
                    onChangeText={setUf}
                    placeholder="MT"
                    maxLength={2}
                    autoCapitalize="characters"
                  />
                </View>
              </View>
            </View>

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
