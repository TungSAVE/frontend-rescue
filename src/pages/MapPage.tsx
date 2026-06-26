import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import type { Map as LeafletMap } from 'leaflet'
import { Crosshair, Layers, Loader2, MapPin, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { WeatherCard } from '@/components/WeatherCard'
import { mapApi } from '@/api/map'
import { cn, formatDate } from '@/lib/utils'
import {
  createSosIcon,
  createReliefIcon,
  createUserLocationIcon,
  SEVERITY_COLOR_MAP,
} from '@/lib/mapIcons'
import {
  URGENCY_LABEL,
  URGENCY_COLOR,
  REQUEST_TYPE_LABEL,
  REQUEST_TYPE_ICON,
  STATUS_LABEL,
  STATUS_COLOR,
  DISASTER_TYPE_LABEL,
  RELIEF_POINT_TYPE_LABEL,
} from '@/lib/constants'

const DEFAULT_CENTER: [number, number] = [21.0285, 105.8542] // Hà Nội

export function MapPage() {
  const navigate = useNavigate()
  const mapRef = useRef<LeafletMap | null>(null)
  const [userPos, setUserPos] = useState<[number, number] | null>(null)
  const [showSos, setShowSos] = useState(true)
  const [showDisaster, setShowDisaster] = useState(true)
  const [showRelief, setShowRelief] = useState(true)
  const [showPanel, setShowPanel] = useState(true)

  // Lấy vị trí user
  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserPos([pos.coords.latitude, pos.coords.longitude]),
      () => setUserPos(null),
      { enableHighAccuracy: false, timeout: 5000 },
    )
  }, [])

  const flyToUser = () => {
    if (userPos && mapRef.current) {
      mapRef.current.flyTo(userPos, 15)
    }
  }

  const { data: sosList, isLoading: loadingSos } = useQuery({
    queryKey: ['map', 'active-sos'],
    queryFn: () => mapApi.activeSos(),
    refetchInterval: 30 * 1000, // refresh 30s
  })

  const { data: disasterAreas } = useQuery({
    queryKey: ['map', 'disaster-areas'],
    queryFn: () => mapApi.disasterAreas(),
  })

  const { data: reliefPoints } = useQuery({
    queryKey: ['map', 'relief-points'],
    queryFn: () => mapApi.reliefPoints(),
  })

  const stats = useMemo(() => {
    const sos = sosList || []
    return {
      total: sos.length,
      urgent: sos.filter((s) => s.urgencyLevel === 'KHAN_CAP').length,
      waiting: sos.filter((s) => s.status === 'CHO_XU_LY').length,
      processing: sos.filter((s) => s.status === 'DANG_XU_LY' || s.status === 'DA_TIEP_NHAN').length,
    }
  }, [sosList])

  const center = userPos || DEFAULT_CENTER

  return (
    <div className="relative h-[calc(100vh-7rem)] -mx-6 -my-6">
      <MapContainer
        center={center}
        zoom={13}
        className="h-full w-full"
        zoomControl={false}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Marker vị trí user */}
        {userPos && (
          <Marker position={userPos} icon={createUserLocationIcon()}>
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">Vị trí của bạn</div>
                <div className="text-xs text-slate-500 font-mono">
                  {userPos[0].toFixed(5)}, {userPos[1].toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Khu vực thiên tai */}
        {showDisaster &&
          disasterAreas?.map((area) => {
            const meta = SEVERITY_COLOR_MAP[area.severityLevel] || SEVERITY_COLOR_MAP.TRUNG_BINH
            return (
              <Circle
                key={`disaster-${area.id}`}
                center={[area.latitude, area.longitude]}
                radius={area.radius || 1000}
                pathOptions={{
                  color: meta.color,
                  fillColor: meta.color,
                  fillOpacity: meta.fillOpacity,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-sm space-y-2 min-w-[220px]">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" style={{ color: meta.color }} />
                      <span className="font-semibold">{area.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                      <span className="text-slate-500">Loại:</span>
                      <span className="font-medium">{DISASTER_TYPE_LABEL[area.disasterType]}</span>
                      <span className="text-slate-500">Mức độ:</span>
                      <span className="font-medium" style={{ color: meta.color }}>
                        {area.severityLevel.replace('_', ' ')}
                      </span>
                      <span className="text-slate-500">Bán kính:</span>
                      <span className="font-medium">{(area.radius || 0) / 1000} km</span>
                      {area.province && (
                        <>
                          <span className="text-slate-500">Tỉnh:</span>
                          <span className="font-medium">{area.province}</span>
                        </>
                      )}
                    </div>
                    {area.description && (
                      <p className="text-xs text-slate-600 pt-1 border-t border-slate-100">
                        {area.description}
                      </p>
                    )}
                    <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                      Bắt đầu: {formatDate(area.startTime)}
                    </div>
                  </div>
                </Popup>
              </Circle>
            )
          })}

        {/* Điểm cứu trợ */}
        {showRelief &&
          reliefPoints?.map((p) => (
            <Marker key={`relief-${p.id}`} position={[p.latitude, p.longitude]} icon={createReliefIcon(p.type)}>
              <Popup>
                <div className="text-sm space-y-2 min-w-[220px]">
                  <div className="font-semibold">{p.name}</div>
                  <Badge variant="outline" className="text-xs">
                    {RELIEF_POINT_TYPE_LABEL[p.type]}
                  </Badge>
                  <div className="text-xs space-y-1">
                    {p.address && (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3 h-3 mt-0.5 text-slate-400 flex-shrink-0" />
                        <span className="text-slate-600">{p.address}</span>
                      </div>
                    )}
                    {p.capacity != null && (
                      <div className="text-slate-600">
                        Sức chứa: <strong>{p.currentOccupancy || 0}/{p.capacity}</strong> người
                      </div>
                    )}
                    {p.contactPerson && (
                      <div className="text-slate-600">Liên hệ: <strong>{p.contactPerson}</strong></div>
                    )}
                    {p.contactPhone && (
                      <a href={`tel:${p.contactPhone}`} className="text-primary hover:underline">
                        📞 {p.contactPhone}
                      </a>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Marker SOS */}
        {showSos &&
          sosList?.map((sos) => (
            <Marker
              key={`sos-${sos.id}`}
              position={[sos.latitude, sos.longitude]}
              icon={createSosIcon(sos.urgencyLevel)}
            >
              <Popup>
                <div className="text-sm space-y-2 min-w-[240px]">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{REQUEST_TYPE_ICON[sos.requestType]}</span>
                    <span className="font-semibold">{REQUEST_TYPE_LABEL[sos.requestType]}</span>
                    <span className="text-xs text-slate-400 font-mono ml-auto">#{sos.id}</span>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', URGENCY_COLOR[sos.urgencyLevel])}>
                      {URGENCY_LABEL[sos.urgencyLevel]}
                    </span>
                    <Badge variant="outline" className={cn('text-xs', STATUS_COLOR[sos.status])}>
                      {STATUS_LABEL[sos.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-700 line-clamp-3">{sos.content}</p>
                  {sos.address && (
                    <div className="flex items-start gap-1.5 text-xs text-slate-500">
                      <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span>{sos.address}</span>
                    </div>
                  )}
                  <div className="text-[11px] text-slate-400">{formatDate(sos.submittedTime)}</div>
                  <Button size="sm" className="w-full" onClick={() => navigate(`/sos/${sos.id}`)}>
                    Xem chi tiết
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {/* Header floating */}
      <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-3 z-[1000] pointer-events-none">
        {/* Stats card */}
        <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-lg p-3 pointer-events-auto">
          <div className="text-xs font-semibold text-slate-700 mb-2">Tình hình hiện tại</div>
          <div className="grid grid-cols-4 gap-3 text-center">
            <div>
              <div className="text-xl font-bold text-slate-900 leading-none">
                {loadingSos ? <Loader2 className="w-4 h-4 animate-spin inline" /> : stats.total}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">SOS active</div>
            </div>
            <div>
              <div className="text-xl font-bold text-red-600 leading-none">{stats.urgent}</div>
              <div className="text-[10px] text-slate-500 mt-1">Khẩn cấp</div>
            </div>
            <div>
              <div className="text-xl font-bold text-amber-600 leading-none">{stats.waiting}</div>
              <div className="text-[10px] text-slate-500 mt-1">Đang chờ</div>
            </div>
            <div>
              <div className="text-xl font-bold text-blue-600 leading-none">{stats.processing}</div>
              <div className="text-[10px] text-slate-500 mt-1">Đang xử lý</div>
            </div>
          </div>
        </div>

        {/* Weather */}
        <div className="pointer-events-auto">
          <WeatherCard latitude={userPos?.[0] || null} longitude={userPos?.[1] || null} locationName="Vị trí của bạn" />
        </div>
      </div>

      {/* Panel filter */}
      <div className="absolute bottom-4 left-4 z-[1000] flex flex-col gap-2 items-start">
        {showPanel ? (
          <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-lg p-3 min-w-[200px]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-700">
                <Layers className="w-3.5 h-3.5" />
                Lớp bản đồ
              </div>
              <button onClick={() => setShowPanel(false)} className="text-xs text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs cursor-pointer hover:bg-slate-50 rounded px-1 py-1">
                <input
                  type="checkbox"
                  checked={showSos}
                  onChange={(e) => setShowSos(e.target.checked)}
                  className="rounded"
                />
                <span>🆘 Yêu cầu cứu trợ ({sosList?.length || 0})</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer hover:bg-slate-50 rounded px-1 py-1">
                <input
                  type="checkbox"
                  checked={showDisaster}
                  onChange={(e) => setShowDisaster(e.target.checked)}
                  className="rounded"
                />
                <span>⚠️ Khu vực thiên tai ({disasterAreas?.length || 0})</span>
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer hover:bg-slate-50 rounded px-1 py-1">
                <input
                  type="checkbox"
                  checked={showRelief}
                  onChange={(e) => setShowRelief(e.target.checked)}
                  className="rounded"
                />
                <span>🏠 Điểm cứu trợ ({reliefPoints?.length || 0})</span>
              </label>
            </div>

            {userPos && (
              <div className="mt-3 pt-3 border-t border-slate-200">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full bg-white shadow-sm hover:bg-slate-50"
                  onClick={flyToUser}
                >
                  <Crosshair className="w-4 h-4" />
                  Về vị trí của tôi
                </Button>
              </div>
            )}
          </div>
        ) : (
          <Button
            size="icon"
            variant="outline"
            className="bg-white shadow-md hover:bg-slate-50"
            onClick={() => setShowPanel(true)}
          >
            <Layers className="w-4 h-4" />
          </Button>
        )}

        {/* Legend */}
        {showPanel && (
          <div className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg shadow-lg p-3 min-w-[200px]">
            <div className="font-semibold text-xs text-slate-700 mb-2">Chú thích</div>
            <div className="space-y-1 text-[11px]">
              <LegendItem color="#dc2626" label="SOS Khẩn cấp (đang nháy)" pulse />
              <LegendItem color="#ea580c" label="SOS Cao" />
              <LegendItem color="#f59e0b" label="SOS Trung bình" />
              <LegendItem color="#10b981" label="SOS Thấp" />
              <div className="border-t border-slate-200 my-1.5" />
              <LegendItem color="#dc2626" label="Vùng thiên tai (theo mức độ)" type="area" />
              <LegendItem color="#3b82f6" label="Vị trí của bạn" type="dot" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function LegendItem({
  color,
  label,
  pulse,
  type = 'circle',
}: {
  color: string
  label: string
  pulse?: boolean
  type?: 'circle' | 'area' | 'dot'
}) {
  return (
    <div className="flex items-center gap-2">
      {type === 'area' ? (
        <div className="w-4 h-4 rounded" style={{ backgroundColor: color, opacity: 0.3, border: `1px solid ${color}` }} />
      ) : (
        <div
          className={cn('w-3 h-3 rounded-full border-2 border-white shadow', pulse && 'animate-pulse')}
          style={{ backgroundColor: color }}
        />
      )}
      <span className="text-slate-700">{label}</span>
    </div>
  )
}