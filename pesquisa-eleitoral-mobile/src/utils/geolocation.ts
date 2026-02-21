import * as Location from 'expo-location'

export interface GeolocationCoordinates {
  latitude: number
  longitude: number
}

export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync()
  return status === 'granted'
}

export async function getCurrentLocation(): Promise<GeolocationCoordinates> {
  const hasPermission = await requestLocationPermission()
  if (!hasPermission) {
    throw new Error('Permissão de localização negada')
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  })

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  }
}

export async function getAddressFromCoordinates(
  latitude: number,
  longitude: number
): Promise<Location.LocationGeocodedAddress[] | null> {
  try {
    const address = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    })
    return address
  } catch (error) {
    console.error('Erro ao obter endereço:', error)
    return null
  }
}
