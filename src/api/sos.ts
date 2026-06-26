import apiClient from './client'
import type {
  ApiResponse,
  PageResponse,
  RescueRequest,
  RescueRequestHistory,
  UrgencyLevel,
  RequestType,
  RescueRequestStatus,
} from '@/types'

export interface CreateSosPayload {
  latitude: number
  longitude: number
  address?: string
  urgencyLevel: UrgencyLevel
  requestType: RequestType
  content: string
  numberOfPeople: number
  imageUrl?: string
}

export interface SosListQuery {
  page?: number
  size?: number
  status?: RescueRequestStatus
  urgencyLevel?: UrgencyLevel
  requestType?: RequestType
  scope?: 'mine' | 'assigned' | 'all'
}

export const sosApi = {
  create: async (payload: CreateSosPayload) => {
    const { data } = await apiClient.post<ApiResponse<RescueRequest>>('/rescue-requests', payload)
    return data.data
  },

  list: async (query: SosListQuery = {}) => {
    const { data } = await apiClient.get<ApiResponse<PageResponse<RescueRequest>>>('/rescue-requests', {
      params: query,
    })
    return data.data
  },

  getById: async (id: number) => {
    const { data } = await apiClient.get<ApiResponse<RescueRequest>>(`/rescue-requests/${id}`)
    return data.data
  },

  cancel: async (id: number, reason?: string) => {
    const { data } = await apiClient.post<ApiResponse<RescueRequest>>(`/rescue-requests/${id}/cancel`, {
      reason,
    })
    return data.data
  },

  history: async (id: number) => {
    const { data } = await apiClient.get<ApiResponse<RescueRequestHistory[]>>(
      `/rescue-requests/${id}/history`,
    )
    return data.data
  },

  // Cho thành viên nhóm
  accept: async (id: number) => {
    const { data } = await apiClient.post<ApiResponse<RescueRequest>>(`/rescue-requests/${id}/accept`)
    return data.data
  },

  reject: async (id: number, reason: string) => {
    const { data } = await apiClient.post<ApiResponse<RescueRequest>>(`/rescue-requests/${id}/reject`, {
      reason,
    })
    return data.data
  },

  updateStatus: async (id: number, status: RescueRequestStatus, note?: string) => {
    const { data } = await apiClient.patch<ApiResponse<RescueRequest>>(`/rescue-requests/${id}/status`, {
      status,
      note,
    })
    return data.data
  },
}
