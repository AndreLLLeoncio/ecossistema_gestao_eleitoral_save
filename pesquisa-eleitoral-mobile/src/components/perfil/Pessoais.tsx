import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function Pessoais() {
  return (
    <View style={styles.full}>
      <View style={styles.main}>

        <View style={styles.block}>
          <Text style={styles.text1}>NOME COMPLETO</Text>
          <Text style={styles.text2}>Joao da Silva</Text>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>CPF</Text>
            <Text style={styles.text2}>000.000.000-00</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.text1}>DATA DE NASCIMENTO</Text>
            <Text style={styles.text2}>01/01/2000</Text>
          </View>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>E-MAIL</Text>
            <Text style={styles.text2}>joao@silva.com</Text>
          </View>

          <View style={styles.block}>
            <Text style={styles.text1}>CELULAR</Text>
            <Text style={styles.text2}>(00) 00000-0000</Text>
          </View>
        </View>

        <View style={styles.edit}>
          <Text style={styles.textEdit}>Editar Dados</Text>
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
  main: {
    width: '90%',
    paddingVertical: 25,
    gap: 20,
  },
  text1: {
    color: '#62748E',
    fontWeight: '500',
  },
  text2: {
    color: '#1D293D',
    fontWeight: '500',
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
  },  
  textEdit: {
    color: '#166BCA',
    fontWeight: '500',
  },
})
