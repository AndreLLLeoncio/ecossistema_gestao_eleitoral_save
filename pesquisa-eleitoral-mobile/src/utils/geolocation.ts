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
 * @returns GeolocationCoordinates com localização padrão
 */
export async function getCurrentLocation(): Promise<GeolocationCoordinates> {
  console.log('📍 Usando localização padrão: São Paulo, SP (-23.5505, -46.6333)')
  return {
    latitude: -23.5505,
    longitude: -46.6333,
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
