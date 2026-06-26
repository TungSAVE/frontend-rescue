import apiClient from './client'
import type { ApiResponse, DisasterArea, ReliefPoint, RescueRequest } from '@/types'

export const mapApi = {
  // Lấy tất cả SOS đang active (CHO_XU_LY, DA_TIEP_NHAN, DANG_XU_LY)
  activeSos: async () => {
    const { data } = await apiClient.get<ApiResponse<RescueRequest[]>>('/map/active-sos')
    return data.data
  },

  disasterAreas: async () => {
    const { data } = await apiClient.get<ApiResponse<DisasterArea[]>>('/map/disaster-areas')
    return data.data
  },

  reliefPoints: async () => {
    const { data } = await apiClient.get<ApiResponse<ReliefPoint[]>>('/map/relief-points')
    return data.data
  },
}
