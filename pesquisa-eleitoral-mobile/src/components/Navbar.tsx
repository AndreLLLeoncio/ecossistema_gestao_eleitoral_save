import { StyleSheet, View, Image } from 'react-native'

export function Navbar() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image source={require('../../assets/logo.png')} style={styles.image} resizeMode="contain" />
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
    width: '25%',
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
  image: {
    width: "100%",
    height: 50,
  },
})
