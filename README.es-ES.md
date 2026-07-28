# Mosque Prayer Times

Una Aplicación Web Progresiva (PWA) para encontrar mezquitas cercanas y ver o contribuir con sus horarios de oración. Construida con Vite + React + TypeScript, estilizada con Tailwind CSS v4 y shadcn/ui, respaldada por Firebase Firestore.

## Características

- 📍 Geolocalización del navegador para encontrar tu posición actual
- 🗺️ Mapa interactivo de Google Maps que muestra mezquitas cercanas en un radio de 500 m
- 🕌 Toca cualquier marcador de mezquita para ver sus horarios de oración
- ✏️ Agrega o actualiza los horarios de oración (almacenados en Firebase Firestore)
- 📲 PWA instalable con soporte para shell offline

## Requisitos Previos

- Node.js 18+
- Yarn
- Un proyecto de [Firebase](https://firebase.google.com/) con Firestore habilitado
- Una clave de API de [Google Cloud](https://console.cloud.google.com/) con estas APIs habilitadas:
  - Maps JavaScript API
  - Places API (New)

## Configuración

```bash
# 1. Instalar dependencias
yarn install

# 2. Configurar variables de entorno
cp .env.example .env
# Completa tus credenciales de Firebase y Google Maps en el archivo .env

# 3. Iniciar el servidor de desarrollo
yarn dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

## Variables de Entorno

| Variable                            | Descripción                  |
| ----------------------------------- | ---------------------------- |
| `VITE_FIREBASE_API_KEY`             | Clave de API de Firebase      |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Dominio de autenticación de Firebase |
| `VITE_FIREBASE_PROJECT_ID`          | ID del proyecto de Firebase   |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Bucket de almacenamiento de Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | ID de remitente de mensajería de Firebase |
| `VITE_FIREBASE_APP_ID`              | ID de la aplicación de Firebase |
| `VITE_GOOGLE_MAPS_API_KEY`          | Clave de API de Google Maps / Places |

## Scripts

| Comando        | Descripción                      |
| -------------- | -------------------------------- |
| `yarn dev`     | Iniciar servidor de desarrollo   |
| `yarn build`   | Compilar para producción         |
| `yarn preview` | Previsualizar la compilación de producción localmente |

## Estructura de Firebase Firestore

```
mosques/
  {placeId}/
    name: string
    address: string
    latitude: number
    longitude: number
    lastUpdated: Timestamp
    prayerTimes/
      fajr: string      // ej. "5:00 AM"
      dhuhr: string
      asr: string
      maghrib: string
      isha: string
      jummah: string
```

## Instalación de la PWA

Después de abrir la aplicación en un navegador compatible (Chrome, Edge, Safari en iOS), verás un aviso de **Instalar**. En iOS, utiliza **Compartir → Agregar a la pantalla de inicio**.

## Stack Tecnológico

- **Vite** – Herramienta de compilación
- **React 19** + **TypeScript**
- **Tailwind CSS v4** – CSS orientado a utilidades
- **shadcn/ui** – Componentes de UI accesibles
- **React Router v7** – Enrutamiento del lado del cliente
- **@vis.gl/react-google-maps** – Integración de Google Maps
- **Firebase JS SDK v11** – Backend de Firestore
- **vite-plugin-pwa** – Generación de service worker y manifiesto
