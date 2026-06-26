import { http, HttpResponse, delay } from 'msw'
import type { User, AuthResponse } from '@/types'
import { mockUsers, getUserIdFromToken, getUserById } from './store'

const API = '/api/v1'

const generateToken = (userId: number) => `mock-jwt-token-${userId}-${Date.now()}`

export const authHandlers = [
  // POST /auth/login
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(400)
    const body = (await request.json()) as { phone: string; password: string }
    const user = mockUsers.find((u) => u.phone === body.phone && u.password === body.password)

    if (!user) {
      return HttpResponse.json(
        { message: 'Số điện thoại hoặc mật khẩu không đúng', data: null },
        { status: 401 },
      )
    }
    if (user.status !== 'ACTIVE') {
      return HttpResponse.json(
        { message: 'Tài khoản đã bị khoá hoặc chưa kích hoạt', data: null },
        { status: 403 },
      )
    }

    const { password, ...userWithoutPwd } = user
    const response: AuthResponse = {
      token: generateToken(user.id),
      user: userWithoutPwd,
    }
    return HttpResponse.json({ message: 'Đăng nhập thành công', data: response })
  }),

  // POST /auth/register
  http.post(`${API}/auth/register`, async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as {
      fullname: string
      username: string
      phone: string
      email: string
      password: string
    }

    if (mockUsers.find((u) => u.phone === body.phone)) {
      return HttpResponse.json(
        { message: 'Số điện thoại đã được đăng ký', data: null },
        { status: 409 },
      )
    }
    if (mockUsers.find((u) => u.username === body.username)) {
      return HttpResponse.json(
        { message: 'Tên đăng nhập đã tồn tại', data: null },
        { status: 409 },
      )
    }

    const newUser: User & { password: string } = {
      id: mockUsers.length + 1,
      fullname: body.fullname,
      username: body.username,
      email: body.email,
      phone: body.phone,
      password: body.password,
      role: 'NGUOI_DAN',
      status: 'ACTIVE',
      createdDate: new Date().toISOString(),
    }
    mockUsers.push(newUser)
    const { password, ...userWithoutPwd } = newUser
    return HttpResponse.json({ message: 'Đăng ký thành công', data: userWithoutPwd })
  }),

  // GET /auth/me
  http.get(`${API}/auth/me`, async ({ request }) => {
    await delay(200)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const user = getUserById(userId)
    if (!user) {
      return HttpResponse.json({ message: 'User không tồn tại', data: null }, { status: 401 })
    }
    return HttpResponse.json({ message: 'OK', data: user })
  }),

  // POST /auth/logout
  http.post(`${API}/auth/logout`, async () => {
    await delay(100)
    return HttpResponse.json({ message: 'Đã đăng xuất', data: null })
  }),
]
