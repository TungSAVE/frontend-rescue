import L from 'leaflet'
import type { UrgencyLevel, ReliefPointType } from '@/types'

// Fix default icon path issue with bundlers
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl })

const URGENCY_HEX: Record<UrgencyLevel, string> = {
  KHAN_CAP: '#dc2626',
  CAO: '#ea580c',
  TRUNG_BINH: '#f59e0b',
  THAP: '#10b981',
}

export function createSosIcon(urgency: UrgencyLevel): L.DivIcon {
  const color = URGENCY_HEX[urgency]
  const pulse = urgency === 'KHAN_CAP'
  const html = `
    <div class="relative" style="width: 32px; height: 32px;">
      ${
        pulse
          ? `<span class="absolute inset-0 rounded-full" style="background:${color};opacity:0.4;animation:pulse 1.5s infinite;"></span>`
          : ''
      }
      <div class="relative flex items-center justify-center rounded-full text-white font-bold text-xs"
           style="width:32px;height:32px;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);">
        🆘
      </div>
    </div>
  `
  return L.divIcon({
    html,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
    className: 'sos-marker',
  })
}

const RELIEF_ICON: Record<ReliefPointType, { emoji: string; bg: string }> = {
  NOI_TRU_AN: { emoji: '🏠', bg: '#3b82f6' },
  KHO_CUU_TRO: { emoji: '📦', bg: '#8b5cf6' },
  TRAM_Y_TE: { emoji: '🏥', bg: '#ef4444' },
  DIEM_TAP_KET: { emoji: '🚩', bg: '#f59e0b' },
}

export function createReliefIcon(type: ReliefPointType): L.DivIcon {
  const { emoji, bg } = RELIEF_ICON[type]
  const html = `
    <div class="flex items-center justify-center rounded-lg text-white text-lg"
         style="width:34px;height:34px;background:${bg};border:2px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.25);">
      ${emoji}
    </div>
  `
  return L.divIcon({
    html,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
    className: 'relief-marker',
  })
}

export function createUserLocationIcon(): L.DivIcon {
  const html = `
    <div class="relative" style="width:20px;height:20px;">
      <span class="absolute inset-0 rounded-full" style="background:#3b82f6;opacity:0.3;animation:pulse 2s infinite;"></span>
      <div class="relative rounded-full" style="width:20px;height:20px;background:#3b82f6;border:3px solid white;box-shadow:0 0 4px rgba(0,0,0,0.4);"></div>
    </div>
  `
  return L.divIcon({
    html,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    className: 'user-marker',
  })
}

export const SEVERITY_COLOR_MAP: Record<string, { color: string; fillOpacity: number }> = {
  THAP: { color: '#10b981', fillOpacity: 0.15 },
  TRUNG_BINH: { color: '#f59e0b', fillOpacity: 0.2 },
  CAO: { color: '#ea580c', fillOpacity: 0.25 },
  RAT_CAO: { color: '#dc2626', fillOpacity: 0.3 },
}
