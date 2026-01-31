# Guia de Implementação - Geolocalização em Entrevistas

## Resumo das Alterações

Foi adicionada a capacidade de capturar e salvar a geolocalização (latitude e longitude) das entrevistas automaticamente através do GPS do dispositivo.

---

## Backend (Node.js/Express)

### 1. Schema do Banco de Dados
Adicionados campos à tabela `Entrevista`:
- `latitude` (Float, opcional)
- `longitude` (Float, opcional)

### 2. Arquivo: `schema.prisma`
```prisma
model Entrevista {
  id              Int       @id @default(autoincrement())
  questionarioId  Int
  usuarioId       Int
  pesquisadorId   Int
  dataInicio      DateTime  @default(now())
  dataFim         DateTime?
  finalizada      Boolean   @default(false)
  latitude        Float?    // ← NOVO
  longitude       Float?    // ← NOVO
  // ... relações
}
```

### 3. Migration
Arquivo: `prisma/migrations/20260128213649_add_geolocation_to_entrevista/migration.sql`

A migration foi criada automaticamente e adiciona as colunas ao banco de dados.

### 4. Controller
Arquivo: `src/modules/entrevistas/entrevista.controller.js`

A função `iniciar()` agora aceita `latitude` e `longitude` no corpo da requisição:

```javascript
async function iniciar(req, res) {
  const { questionarioId, usuarioId, pesquisadorId, latitude, longitude } = req.body
  // ...
}
```

### 5. Service
Arquivo: `src/modules/entrevistas/entrevista.service.js`

A função `iniciarEntrevista()` agora recebe e salva a geolocalização:

```javascript
async function iniciarEntrevista(questionarioId, usuarioId, pesquisadorId, latitude, longitude) {
  // ... validações
  const entrevista = await prisma.entrevista.create({
    data: {
      questionarioId,
      usuarioId,
      pesquisadorId,
      dataInicio: new Date(),
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null
    },
    // ...
  })
}
```

---

## Frontend (React Native/Expo)

### 1. Utilitário de Geolocalização
Arquivo: `src/utils/geolocation.ts`

Funções disponíveis:
- `requestLocationPermission()` - Solicita permissão ao usuário
- `getCurrentLocation()` - Obtém coordenadas atuais
- `getAddressFromCoordinates()` - Obtém endereço a partir de coordenadas

### 2. API Service
Arquivo: `src/services/api.ts`

A função `iniciarEntrevista()` agora suporta latitude e longitude opcionais:

```typescript
export async function iniciarEntrevista(payload: {
  questionarioId: number
  usuarioId: number
  pesquisadorId: number
  latitude?: number      // ← NOVO
  longitude?: number     // ← NOVO
})
```

### 3. Instalação de Dependência
Você precisa instalar o pacote de localização do Expo (se ainda não tiver):

```bash
cd pesquisa-eleitoral-mobile
npx expo install expo-location
```

### 4. Configuração de Permissões

#### iOS - Arquivo: `app.json`
Adicione ou atualize:
```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Precisamos acessar sua localização para registrar onde a entrevista foi realizada"
        }
      ]
    ],
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "Precisamos da sua localização para salvar onde a entrevista foi realizada",
        "NSLocationAlwaysAndWhenInUseUsageDescription": "Precisamos da sua localização para salvar onde a entrevista foi realizada"
      }
    }
  }
}
```

#### Android - Arquivo: `app.json`
Adicione ou atualize:
```json
{
  "expo": {
    "android": {
      "permissions": [
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION"
      ]
    }
  }
}
```

---

## Exemplo de Uso no Componente

```typescript
import { iniciarEntrevista } from '@/src/services/api'
import { getCurrentLocation } from '@/src/utils/geolocation'

async function handleIniciarEntrevista() {
  try {
    // Obter localização
    const location = await getCurrentLocation()
    
    // Iniciar entrevista com localização
    const resultado = await iniciarEntrevista({
      questionarioId: 1,
      usuarioId: 123,
      pesquisadorId: 456,
      latitude: location?.latitude,
      longitude: location?.longitude,
    })
    
    console.log('Entrevista iniciada:', resultado)
  } catch (error) {
    console.error('Erro:', error)
  }
}
```

---

## Próximos Passos

1. **Executar a migration no banco de dados** (se ainda não feito):
   ```bash
   cd pesquisa-eleitoral-backend
   npx prisma migrate deploy
   ```

2. **Instalar dependência de localização** no frontend:
   ```bash
   cd pesquisa-eleitoral-mobile
   npx expo install expo-location
   ```

3. **Atualizar permissões** no `app.json` conforme instruções acima

4. **Integrar captura de localização** nos componentes que iniciam entrevistas

5. **Testar** em dispositivo físico ou emulador com permissão de localização ativada

---

## Notas Importantes

- A geolocalização é **opcional** - as entrevistas podem ser criadas sem coordenadas
- Os campos são salvos como `Float` com precisão de até 6 casas decimais (precisão de ~0.1 metro)
- Latitude: -90 a +90 (sul a norte)
- Longitude: -180 a +180 (oeste a leste)
- Recomenda-se capturar a localização no **início** da entrevista

---

## Estrutura de Requisição HTTP

**POST** `/entrevistas`

```json
{
  "questionarioId": 1,
  "usuarioId": 123,
  "pesquisadorId": 456,
  "latitude": -23.55052,
  "longitude": -46.6333
}
```

**Resposta:**
```json
{
  "id": 789,
  "questionarioId": 1,
  "usuarioId": 123,
  "pesquisadorId": 456,
  "dataInicio": "2026-01-28T21:45:00Z",
  "dataFim": null,
  "finalizada": false,
  "latitude": -23.55052,
  "longitude": -46.6333,
  "questionario": { ... },
  "usuario": { ... },
  "pesquisador": { ... }
}
```
