import { StyleSheet, View, Text } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import { useIsOnline } from '../../services/sync'
import { getSession } from '../../stores/session'


export function Nav({}) {
  const isOnline = useIsOnline()
  const session = getSession()

  return (
    <View style={styles.nav}>
      <View style={styles.perfil}>
        {/* <View style={styles.perfilFoto}></View> */}
        <View style={styles.perfilTexto}>
          <Text style={styles.perfilNome}>Olá, {session?.user?.nome || 'Usuário'}</Text>
          <Text style={styles.perfilBemVindo}>Bem-vindo de volta!</Text>
        </View>
      </View>
      
      <View style={[styles.sincronia, isOnline ? styles.sincroniaOnline : styles.sincroniaOffline]}>
        <Feather name="cloud" size={24} color={isOnline ? '#00A53D' : '#d32f2f'} />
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
    width: 50,
    height: 50,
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
    paddingHorizontal: 20,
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
  },
  textOnline: {
    color: '#00A53D',
  },
  textOffline: {
    color: '#d32f2f',
  },
})

