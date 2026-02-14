import { View, StyleSheet, Text, Pressable } from "react-native"
import Feather from '@expo/vector-icons/Feather';


export function Endereco() {
  return (
    <View style={styles.full}>
      <View style={styles.main}>

        <View style={styles.block}>
          <Text style={styles.text1}>LOGRADOURO</Text>
          <Text style={styles.text2}>Avenida Historiador Rubens de Mendonça</Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.text1}>NÚMERO</Text>
          <Text style={styles.text2}>123</Text>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>COMPLEMENTO</Text>
            <Text style={styles.text2}>Apto 302, Bloco B</Text>
          </View>
          <View style={styles.block}>
            <Text style={styles.text1}>BAIRRO</Text>
            <Text style={styles.text2}>Centro</Text>
          </View>
        </View>

        <View style={styles.line}>
          <View style={styles.block}>
            <Text style={styles.text1}>CIDADE / UF</Text>
            <Text style={styles.text2}>Cuiaba - MT</Text>
          </View>

          <View style={styles.block}>
            <Text style={styles.text1}>CEP</Text>
            <Text style={styles.text2}>78000-000</Text>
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
