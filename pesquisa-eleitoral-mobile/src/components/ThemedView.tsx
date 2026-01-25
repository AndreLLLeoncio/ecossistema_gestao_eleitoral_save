import { View, type ViewProps } from 'react-native'

import { useColorScheme } from '../hooks/useColorScheme'
import { Colors } from '../theme/colors'

type ThemedViewProps = ViewProps & {
  lightColor?: string
  darkColor?: string
}

export function ThemedView({ style, lightColor, darkColor, ...props }: ThemedViewProps) {
  const scheme = useColorScheme()
  const backgroundColor = scheme === 'dark' ? darkColor || Colors.dark.background : lightColor || Colors.light.background

  return <View style={[{ backgroundColor }, style]} {...props} />
}
