import { StyleSheet } from 'react-native'

import { ThemedText } from '../src/components/ThemedText'
import { ThemedView } from '../src/components/ThemedView'

export default function CidadaoScreen() {
  return (
    <ThemedView style={styles.screen}>
      <ThemedText type="title">Área do Cidadão</ThemedText>
      <ThemedText style={styles.subtitle}>Login concluído com sucesso.</ThemedText>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 24,
  },
  subtitle: {
    color: '#6b7280',
  },
})
