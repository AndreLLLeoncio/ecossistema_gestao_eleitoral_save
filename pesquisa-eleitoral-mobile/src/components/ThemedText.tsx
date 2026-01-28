import { Text, type TextProps, StyleSheet } from 'react-native'

import { useColorScheme } from '../hooks/useColorScheme'
import { Colors } from '../theme/colors'

type ThemedTextProps = TextProps & {
  type?: 'default' | 'defaultSemiBold' | 'title' | 'link'
}

export function ThemedText({ style, type = 'default', ...props }: ThemedTextProps) {
  const scheme = useColorScheme()
  const color = Colors[scheme].text

  return (
    <Text
      style={[
        { color },
        type === 'title' && styles.title,
        type === 'defaultSemiBold' && styles.defaultSemiBold,
        type === 'link' && styles.link,
        style,
      ]}
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  defaultSemiBold: {
    fontWeight: '600',
  },
  link: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
})
