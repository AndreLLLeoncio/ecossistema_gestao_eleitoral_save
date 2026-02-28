import { StyleSheet, View, Image, useWindowDimensions } from 'react-native'

export function Navbar() {
  const { width } = useWindowDimensions()
  const isSmall = width < 500

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../../assets/logo.png')}
          style={[styles.image, isSmall && styles.imageSmall]}
          resizeMode="contain"
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 25,
    paddingBottom: 15,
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
    width: '70%',
    paddingHorizontal: 16,
  },
  image: {
    width: '50%',
    height: 50,
  },
  imageSmall: {
    width: '80%',
    height: 40,
  },
})