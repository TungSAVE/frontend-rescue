import { useWeather, getWeatherInfo } from '@/hooks/useWeather'
import { Cloud, Droplets, Wind, AlertTriangle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface WeatherCardProps {
  latitude: number | null
  longitude: number | null
  locationName?: string
}

export function WeatherCard({ latitude, longitude, locationName }: WeatherCardProps) {
  const { data, isLoading, error } = useWeather(latitude, longitude)

  if (latitude === null || longitude === null) {
    return (
      <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-lg p-3 text-xs text-slate-500">
        Đang lấy vị trí...
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-lg p-3 flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
        <span className="text-xs text-slate-600">Đang tải thời tiết...</span>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="bg-white/95 backdrop-blur-sm border border-red-200 rounded-lg shadow-lg p-3 text-xs text-red-600">
        Không tải được thời tiết
      </div>
    )
  }

  const info = getWeatherInfo(data.weatherCode)
  const isHighRisk = info.risk === 'high'

  return (
    <div
      className={cn(
        'bg-white/95 backdrop-blur-sm border rounded-lg shadow-lg overflow-hidden min-w-[260px]',
        isHighRisk ? 'border-red-300' : 'border-slate-200',
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'px-4 py-2 flex items-center justify-between',
          isHighRisk ? 'bg-red-500 text-white' : 'bg-slate-50 text-slate-700',
        )}
      >
        <div className="flex items-center gap-2">
          <Cloud className="w-4 h-4" />
          <span className="text-xs font-semibold">Thời tiết hiện tại</span>
        </div>
        {isHighRisk && (
          <div className="flex items-center gap-1 text-xs">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="font-medium">Nguy cơ cao</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        {locationName && <div className="text-xs text-slate-500 -mt-1">{locationName}</div>}

        <div className="flex items-center gap-3">
          <div className="text-4xl">{info.icon}</div>
          <div>
            <div className="text-3xl font-bold text-slate-900 leading-none">
              {Math.round(data.temperature)}°C
            </div>
            <div className="text-xs text-slate-600 mt-1">{info.label}</div>
            <div className="text-xs text-slate-400">Cảm giác như {Math.round(data.apparentTemperature)}°C</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-col items-center text-center">
            <Droplets className="w-4 h-4 text-blue-500 mb-0.5" />
            <div className="text-xs font-semibold text-slate-700">{data.humidity}%</div>
            <div className="text-[10px] text-slate-400">Độ ẩm</div>
          </div>
          <div className="flex flex-col items-center text-center">
            <Wind className="w-4 h-4 text-slate-500 mb-0.5" />
            <div className="text-xs font-semibold text-slate-700">{Math.round(data.windSpeed)} km/h</div>
            <div className="text-[10px] text-slate-400">Gió</div>
          </div>
          <div className="flex flex-col items-center text-center">
            <Cloud className="w-4 h-4 text-blue-600 mb-0.5" />
            <div className="text-xs font-semibold text-slate-700">{data.precipitation} mm</div>
            <div className="text-[10px] text-slate-400">Mưa</div>
          </div>
        </div>

        {isHighRisk && (
          <div className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded p-2 leading-relaxed">
            ⚠️ Thời tiết có nguy cơ cao gây thiên tai. Hạn chế di chuyển và chú ý cảnh báo.
          </div>
        )}
      </div>
    </div>
  )
}
