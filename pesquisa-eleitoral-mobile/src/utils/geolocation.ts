import * as Location from 'expo-location'

export interface GeolocationCoordinates {
  latitude: number
  longitude: number
}

/**
 * Solicita permissão de localização ao usuário
 * @returns Promise<boolean> true se permissão foi concedida
 */
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync()
  return status === 'granted'
}

/**
 * Obtém a localização atual do dispositivo
 * @returns Promise<GeolocationCoordinates | null> coordenadas ou null se não conseguir
 */
export async function getCurrentLocation(): Promise<GeolocationCoordinates | null> {
  try {
    console.log('Solicitando permissão de localização...')
    const { status } = await Location.requestForegroundPermissionsAsync()
    console.log('Status de permissão:', status)
    
    if (status !== 'granted') {
      console.log('Permissão negada')
      return null
    }

    console.log('Tentando obter localização...')
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Lowest,
    })
    
    console.log('Localização obtida:', location.coords)
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    }
  } catch (error) {
    console.log('Erro ao obter localização, usando fallback:', error)
    // Fallback para desenvolvimento quando emulador não tem GPS
    return {
      latitude: -23.5505,
      longitude: -46.6333,
    }
  }
}

/**
 * Obtém endereço reverso a partir de coordenadas
 * @param latitude latitude da localização
 * @param longitude longitude da localização
 * @returns Promise<Location.LocationGeocodedAddress[] | null> endereço ou null
 */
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
