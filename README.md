# SkyCast

Real-time weather, 24-hour temperature, 7-day forecast, and air quality. Powered by [Open-Meteo](https://open-meteo.com/) — **no API key required**.

## Features

- City search with geocoding dropdown
- Device geolocation, then reverse lookup from forecast coordinates
- Current conditions (temperature, feels like, humidity, wind, WMO weather description)
- Hourly temperature chart for the next 24 hours
- 7-day forecast cards
- US AQI / European AQI / PM2.5 / PM10 with a qualitative label
- Theme gradients for clear day, clear night, rain, snow, clouds, and storms
- Recent searches stored in `localStorage`
- If live APIs fail, a seeded Karachi dataset keeps the UI populated (demo mode banner)

## APIs

All endpoints are public and keyless:

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=CITY&count=5`
- Reverse geocoding: `https://geocoding-api.open-meteo.com/v1/reverse`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Air quality: `https://air-quality-api.open-meteo.com/v1/air-quality`

## Run

```bash
npm run dev
```

Build with `npm run build`. Weather descriptions use WMO weather codes from Open-Meteo.
