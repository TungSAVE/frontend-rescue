import apiClient from './client'
import type { ApiResponse, AuthResponse, User } from '@/types'

export interface LoginPayload {
  phone: string
  password: string
}

export interface RegisterPayload {
  fullname: string
  username: string
  phone: string
  email: string
  password: string
}

export const authApi = {
  login: async (payload: LoginPayload) => {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', payload)
    return data.data
  },

  register: async (payload: RegisterPayload) => {
    const { data } = await apiClient.post<ApiResponse<User>>('/auth/register', payload)
    return data.data
  },

  me: async () => {
    const { data } = await apiClient.get<ApiResponse<User>>('/auth/me')
    return data.data
  },

  logout: async () => {
    await apiClient.post('/auth/logout')
  },
}
