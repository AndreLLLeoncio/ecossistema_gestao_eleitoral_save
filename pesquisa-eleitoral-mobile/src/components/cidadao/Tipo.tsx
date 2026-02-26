import { Pressable, View } from 'react-native'

import { ThemedText } from '../ThemedText'
import { styles } from './Identificação.styles'

export type Opcao = 'anonimo' | 'existente' | 'novo'

type TipoProps = {
  opcao: Opcao
  onChange: (value: Opcao) => void
}

export default function Tipo({ opcao, onChange }: TipoProps) {
  return (
    <View style={styles.options}>
      {[
        { key: 'novo', label: 'Se identificar', label2: 'Fornece dados pessoais' },
        { key: 'anonimo', label: 'Anônima', label2: 'Sem identificação' },
      ].map((opt) => (
        <Pressable
          key={opt.key}
          style={[styles.option, opcao === opt.key && styles.optionActive]}
          onPress={() => onChange(opt.key as Opcao)}>
          <View style={styles.optionContent}>
            <View
              style={[
                styles.optionRadio,
                opcao === opt.key && styles.optionRadioActive,
              ]}
            >
              <View
                style={[
                  styles.optionRadioDot,
                  opcao === opt.key && styles.optionRadioDotActive,
                ]}
              />
            </View>
            <View style={styles.optionTextWrap}>
              <ThemedText
                style={opcao === opt.key ? styles.optionLabelActive : styles.optionLabel}>
                {opt.label}
              </ThemedText>
              <ThemedText
                style={opcao === opt.key ? styles.optionLabel2Active : styles.optionLabel2}>
                {opt.label2}
              </ThemedText>
            </View>
          </View>
        </Pressable>
      ))}
    </View>
  )
}

