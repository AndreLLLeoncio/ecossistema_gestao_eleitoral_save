import { View, StyleSheet, Text, Pressable } from "react-native"

export type FiltroHistorico = 'todos' | 'completos' | 'pendentes'

type HeaderProps = {
  filtro: FiltroHistorico
  onFiltroChange: (filtro: FiltroHistorico) => void
}

export function Header({ filtro, onFiltroChange }: HeaderProps) {
  return (
    <View style={styles.full}>
      <View style={styles.main}>
        <Text style={styles.title}>Histórico</Text>
        <View style={styles.buttons}>
          <Pressable 
            style={[styles.button, filtro === 'todos' && styles.buttonActive]}
            onPress={() => onFiltroChange('todos')}>
            <Text style={[styles.buttonText, filtro === 'todos' && styles.buttonTextActive]}>Todos</Text>
          </Pressable>
          <Pressable 
            style={[styles.button, filtro === 'completos' && styles.buttonActive]}
            onPress={() => onFiltroChange('completos')}>
            <Text style={[styles.buttonText, filtro === 'completos' && styles.buttonTextActive]}>Completos</Text>
          </Pressable>
          <Pressable 
            style={[styles.button, filtro === 'pendentes' && styles.buttonActive]}
            onPress={() => onFiltroChange('pendentes')}>
            <Text style={[styles.buttonText, filtro === 'pendentes' && styles.buttonTextActive]}>Pendentes</Text>
          </Pressable>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  full: {
    width: '100%',
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  main: {
    width: '90%',
    gap: 10,
  },
  title: {
    fontSize: 25,
    fontWeight: '600',
    color: '#111827',
  },
  buttons: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
  },
  button: {
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  buttonActive: {
    backgroundColor: '#166BCA',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#45556C',
  },
  buttonTextActive: {
    color: '#FFFFFF',
  },
})
