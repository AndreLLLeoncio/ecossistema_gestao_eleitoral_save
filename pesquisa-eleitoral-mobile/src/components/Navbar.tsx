import { StyleSheet, View, Pressable, Text } from 'react-native'
import { MaterialCommunityIcons } from '@expo/vector-icons'

interface NavbarProps {
  title?: string
  showBackButton?: boolean
  rightAction?: {
    label: string
    onPress: () => void
  }
}

export function Navbar({ title, showBackButton, rightAction }: NavbarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <MaterialCommunityIcons name="database-search-outline" size={35} color="white" />
        
        <View style={styles.textContainer}>
          <Text style={styles.text}>ECOSSISTEMA</Text>
          <Text style={styles.text}>GESTÃO ELEITORAL</Text>
        </View>

      </View>
      
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 25,
    paddingBottom: 20,
    backgroundColor: '#166bca',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
  },
  textContainer: {
    flexDirection: 'column',
    gap: 1,
  },
  text: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
})
