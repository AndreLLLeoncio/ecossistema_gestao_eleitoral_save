import { Text, type TextProps, StyleSheet } from 'react-native'

import { useColorScheme } from '../hooks/useColorScheme'
import { Colors } from '../theme/colors'

type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'link'
}

export function ThemedText({ style, type = 'default', ...props }: ThemedTextProps) {
  const scheme = useColorScheme()
  const color = Colors[scheme].text

  return (
    <Text
      style={[
        { color },
        type === 'title' && styles.title,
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
  link: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
})
