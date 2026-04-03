import { StyleSheet, View, Text, Image } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { useIsOnline } from '../../services/sync'
import { getSession } from '../../stores/session'
import { useEffect, useState } from 'react'


export function Nav({}) {
  const isOnline = useIsOnline()
  const [session, setSessionState] = useState<any>(null)
  const [profileImage, setProfileImage] = useState<string | undefined>(undefined)
  useEffect(() => {
    (async () => {
      const sess = await getSession()
      setSessionState(sess)
      setProfileImage(sess?.user?.profileImage)
    })()
  }, [])

  return (
    <View style={styles.nav}>
      <View style={styles.perfil}>
        {/* Foto de perfil do usuário */}
        <View style={styles.perfilFoto}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={{ width: 50, height: 50, borderRadius: 300 }} />
          ) : null}
        </View>
        <View style={styles.perfilTexto}>
          <Text style={styles.perfilNome}>Olá, {session?.user?.nome || 'Usuário'}</Text>
          <Text style={styles.perfilBemVindo}>Bem-vindo de volta!</Text>
        </View>
      </View>
      <View style={[styles.sincronia, isOnline ? styles.sincroniaOnline : styles.sincroniaOffline]}>
        <Feather name="cloud" size={20} color={isOnline ? '#00A53D' : '#d32f2f'} />
        <Text style={[styles.sincroniaTexto, isOnline ? styles.textOnline : styles.textOffline]}>
          {isOnline ? 'Sincronizado' : 'Offline'}
        </Text>
      </View>
    </View>
  )
}



const styles = StyleSheet.create({
  nav: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  perfil:{
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  perfilFoto:{
    borderRadius: 300,
    backgroundColor: '#166bca',
    width: 40,
    height: 40,
    flexShrink: 0,
  },
  perfilTexto:{
    gap: 2,
  },
  perfilNome:{
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  perfilBemVindo:{
    fontSize: 14,
    color: '#757575',
  },
  sincronia: {
    flexDirection: 'row',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  sincroniaOnline: {
    backgroundColor: '#baf0cc',
  },
  sincroniaOffline: {
    backgroundColor: '#fde0e0',
  },
  sincroniaTexto: {
    marginLeft: 8,
    fontWeight: '600',
    fontSize: 12,
  },
  textOnline: {
    color: '#00A53D',
  },
  textOffline: {
    color: '#d32f2f',
  },
})

