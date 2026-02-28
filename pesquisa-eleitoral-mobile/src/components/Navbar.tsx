import { StyleSheet, View, Image, useWindowDimensions } from 'react-native'

export function Navbar() {
  const { width } = useWindowDimensions()
  const isSmall = width < 500

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/logo.png')}
        style={[styles.image, isSmall && styles.imageSmall]}
        resizeMode="contain"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 25,
    paddingBottom: 15,
    paddingLeft: 16,
    backgroundColor: '#166bca',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  image: {
    width: 150,
    height: 50,
  },
  imageSmall: {
    width: 120,
    height: 40,
  },
})