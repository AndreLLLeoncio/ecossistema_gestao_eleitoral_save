import type { ComponentProps } from 'react'
import { StyleSheet, View, Text, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePathname, useRouter } from 'expo-router'
import Feather from '@expo/vector-icons/Feather'

const items: Array<{
  key: string
  label: string
  icon: ComponentProps<typeof Feather>['name']
  route: string
}> = [
  { key: 'home', label: 'Inicio', icon: 'home', route: '/home' },
  // { key: 'mapa', label: 'Mapa', icon: 'map', route: '/mapa' },
  { key: 'historico', label: 'Historico', icon: 'clock', route: '/historico' },
  { key: 'perfil', label: 'Perfil', icon: 'user', route: '/perfil' },
]

export function BottomBar() {

  const router = useRouter()
  const pathname = usePathname()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.fixed, { paddingBottom: insets.bottom }]}> 
      <View style={styles.main}>
        {items.map((item) => {
          const isActive = pathname === item.route
          return (
            <Pressable
              key={item.key}
              onPress={() => router.replace(item.route)}
              style={({ pressed }) => [
                styles.item,
                isActive && styles.itemActive,
                pressed && styles.itemPressed,
              ]}
            >
              <Feather
                name={item.icon}
                size={25}
                color={isActive ? '#FFFFFF' : '#6B7280'}
              />
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {item.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  fixed: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    zIndex: 100,
  },
  main: {
    width: '100%',
    paddingHorizontal: 24,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  itemPressed: {
    opacity: 0.7,
  },
  itemActive: {
    backgroundColor: '#166BCA',
    borderRadius: 14,
    paddingVertical: 15,
  },
  label: {
    fontSize: 15,
    color: '#6B7280',
  },
  labelActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
})

