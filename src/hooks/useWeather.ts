import { useQuery } from '@tanstack/react-query'

export interface WeatherData {
  temperature: number
  apparentTemperature: number
  humidity: number
  precipitation: number
  weatherCode: number
  windSpeed: number
  windDirection: number
  isDay: number
  time: string
}

const WEATHER_CODE_DESC: Record<number, { label: string; icon: string; risk: 'low' | 'medium' | 'high' }> = {
  0: { label: 'Trời quang', icon: '☀️', risk: 'low' },
  1: { label: 'Ít mây', icon: '🌤️', risk: 'low' },
  2: { label: 'Có mây', icon: '⛅', risk: 'low' },
  3: { label: 'Nhiều mây', icon: '☁️', risk: 'low' },
  45: { label: 'Sương mù', icon: '🌫️', risk: 'medium' },
  48: { label: 'Sương mù đóng băng', icon: '🌫️', risk: 'medium' },
  51: { label: 'Mưa phùn nhẹ', icon: '🌦️', risk: 'low' },
  53: { label: 'Mưa phùn vừa', icon: '🌦️', risk: 'medium' },
  55: { label: 'Mưa phùn dày', icon: '🌧️', risk: 'medium' },
  61: { label: 'Mưa nhẹ', icon: '🌧️', risk: 'medium' },
  63: { label: 'Mưa vừa', icon: '🌧️', risk: 'high' },
  65: { label: 'Mưa to', icon: '⛈️', risk: 'high' },
  71: { label: 'Tuyết nhẹ', icon: '🌨️', risk: 'medium' },
  73: { label: 'Tuyết vừa', icon: '🌨️', risk: 'high' },
  75: { label: 'Tuyết to', icon: '❄️', risk: 'high' },
  80: { label: 'Mưa rào nhẹ', icon: '🌦️', risk: 'medium' },
  81: { label: 'Mưa rào vừa', icon: '🌧️', risk: 'high' },
  82: { label: 'Mưa rào dữ dội', icon: '⛈️', risk: 'high' },
  95: { label: 'Dông', icon: '⛈️', risk: 'high' },
  96: { label: 'Dông kèm mưa đá nhẹ', icon: '⛈️', risk: 'high' },
  99: { label: 'Dông kèm mưa đá to', icon: '⛈️', risk: 'high' },
}

export function getWeatherInfo(code: number) {
  return WEATHER_CODE_DESC[code] || { label: 'Không rõ', icon: '🌡️', risk: 'low' as const }
}

export function useWeather(latitude: number | null, longitude: number | null) {
  return useQuery({
    queryKey: ['weather', latitude, longitude],
    queryFn: async (): Promise<WeatherData> => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m&timezone=Asia%2FBangkok`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Weather API failed')
      const json = await res.json()
      return {
        temperature: json.current.temperature_2m,
        apparentTemperature: json.current.apparent_temperature,
        humidity: json.current.relative_humidity_2m,
        precipitation: json.current.precipitation,
        weatherCode: json.current.weather_code,
        windSpeed: json.current.wind_speed_10m,
        windDirection: json.current.wind_direction_10m,
        isDay: json.current.is_day,
        time: json.current.time,
      }
    },
    enabled: latitude !== null && longitude !== null,
    staleTime: 5 * 60 * 1000, // 5 phút
    refetchInterval: 5 * 60 * 1000,
  })
}
