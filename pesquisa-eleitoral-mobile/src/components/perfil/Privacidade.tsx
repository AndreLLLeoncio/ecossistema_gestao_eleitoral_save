import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function Privacidade() {
  return (
    <View style={styles.full}>
      <View style={styles.container}>
        <View style={styles.termos}>
          <Text style={styles.termosText}>Termos aceitos em 15/01/2024</Text>
        </View>
        <Text style={styles.privacidadeText}>A sua privacidade é nossa prioridade. Todos os dados coletados nesta plataforma são utilizados exclusivamente para fins de pesquisa eleitoral, respeitando integralmente a Lei Geral de Proteção de Dados (LGPD - Lei 13.709/2018). Suas informações pessoais são armazenadas de forma segura e não serão compartilhadas com terceiros sem o seu consentimento...</Text>
        <View style={styles.politicaContainer}>
          <Text style={styles.politicaText}>Ler Política Completa</Text>
          <Feather name="arrow-right" size={20} color="#166BCA" />
        </View>

      </View>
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
  container: {
    width: '90%',
    gap: 16,
    paddingVertical: 25,
  },
  termos: {
    backgroundColor: '#F0FDF4',
    alignSelf: 'flex-start',
    padding: 12,
    borderRadius: 10,
  },
  termosText: {
    color: '#008236',
    fontSize: 14,
    fontWeight: '500',
  },
  privacidadeText: {
    color: '#62748E',
    lineHeight: 20,
    fontWeight: '500',
  },
  politicaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  politicaText: {
    color: '#166BCA',
    fontSize: 14,
    fontWeight: '500',
  },
})
