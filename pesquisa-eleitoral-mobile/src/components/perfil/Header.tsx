import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, StyleSheet, Text, Pressable, Image, Alert } from "react-native"
import * as FileSystem from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { useEffect, useState } from 'react'
import { getSession, setSession } from '../../stores/session'
import { atualizarEntrevistado } from '../../services/api'
import RNFS from 'react-native-fs'


export function Header() {
  const [profileImage, setProfileImage] = useState<string | undefined>(undefined)
  const [nome, setNome] = useState<string>('')
  const [userId, setUserId] = useState<number | null>(null)

useEffect(() => {
  (async () => {
    const sess = await getSession()
    console.log('sessão carregada:', JSON.stringify(sess))
    setProfileImage(sess?.user?.profileImage)
    setNome(sess?.user?.nome || 'Admin')
    setUserId(sess?.user?.id || null)
  })()
}, [])

const handlePickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  })

  if (!result.canceled && result.assets?.length > 0) {
    const originalUri = result.assets[0].uri

    try {
      const pasta = `${RNFS.DocumentDirectoryPath}/profileImages`
      const pastaExiste = await RNFS.exists(pasta)
      if (!pastaExiste) {
        await RNFS.mkdir(pasta)
      }

      const destPath = `${pasta}/profile_${userId}.jpg`
      
      // No Android a URI vem como content:// então precisa copiar assim
      await RNFS.copyFile(originalUri, destPath)

            if (userId) {
              await atualizarEntrevistado(userId, { profileImage: `file://${destPath}` })
              // Salva a imagem de perfil separadamente
              try {
                await AsyncStorage.setItem(`profileImage_${userId}`, `file://${destPath}`);
              } catch (e) {
                console.log('Erro ao salvar profileImage separado:', e);
              }
              const sess = await getSession()
              await setSession({ ...sess.user, profileImage: `file://${destPath}` }, sess.token)
              setProfileImage(`file://${destPath}`)
            } else {
              Alert.alert('Erro', 'Usuário não encontrado')
            }

    } catch (e) {
      Alert.alert('Erro ao salvar imagem', String(e))
      console.error(e)
    }
  }
}

  return (
    <View style={styles.full}>
      <Pressable style={styles.foto} onPress={handlePickImage}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.fotoImg} />
        ) : null}
      </Pressable>
      <Text style={styles.nome}>{nome}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 22,
    marginBottom: 30,
  },
  foto: {
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    borderWidth: 4,
    borderColor: '#2B7FFF',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fotoImg: {
    width: 112,
    height: 112,
    borderRadius: 999,
    resizeMode: 'cover',
  },
  nome: {
    color: '#0F172B',
    fontSize: 25,
  },
})