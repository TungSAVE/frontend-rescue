import { http, HttpResponse, delay } from 'msw'
import type { RescueRequest, RescueRequestHistory } from '@/types'
import {
  mockSosRequests,
  mockSosHistory,
  getNextSosId,
  getNextHistoryId,
  getUserIdFromToken,
  getUserById,
} from './store'

const API = '/api/v1'

export const sosHandlers = [
  // POST /rescue-requests - tạo SOS mới
  http.post(`${API}/rescue-requests`, async ({ request }) => {
    await delay(400)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const user = getUserById(userId)
    if (!user) {
      return HttpResponse.json({ message: 'User không tồn tại', data: null }, { status: 401 })
    }

    const body = (await request.json()) as any
    const sos: RescueRequest = {
      id: getNextSosId(),
      userId,
      user,
      latitude: body.latitude,
      longitude: body.longitude,
      address: body.address,
      urgencyLevel: body.urgencyLevel,
      requestType: body.requestType,
      content: body.content,
      numberOfPeople: body.numberOfPeople || 1,
      imageUrl: body.imageUrl,
      status: 'CHO_XU_LY',
      submittedTime: new Date().toISOString(),
    }
    mockSosRequests.unshift(sos)

    // Tạo history
    mockSosHistory.push({
      id: getNextHistoryId(),
      rescueRequestId: sos.id,
      handlerId: userId,
      handlerName: user.fullname,
      action: 'TAO_YEU_CAU',
      statusAfter: 'CHO_XU_LY',
      actionTime: sos.submittedTime,
    })

    return HttpResponse.json({ message: 'Đã gửi yêu cầu cứu trợ', data: sos })
  }),

  // GET /rescue-requests - danh sách
  http.get(`${API}/rescue-requests`, async ({ request }) => {
    await delay(300)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const user = getUserById(userId)
    if (!user) {
      return HttpResponse.json({ message: 'User không tồn tại', data: null }, { status: 401 })
    }

    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '0')
    const size = parseInt(url.searchParams.get('size') || '20')
    const status = url.searchParams.get('status')
    const urgencyLevel = url.searchParams.get('urgencyLevel')
    const requestType = url.searchParams.get('requestType')
    const scope = url.searchParams.get('scope') || 'all'

    let filtered = [...mockSosRequests]

    // Scope filter
    if (scope === 'mine') {
      filtered = filtered.filter((s) => s.userId === userId)
    } else if (scope === 'assigned') {
      // Chỉ SOS gán cho user hiện tại
      filtered = filtered.filter((s) => s.assignedMemberId === userId)
    }

    if (status) filtered = filtered.filter((s) => s.status === status)
    if (urgencyLevel) filtered = filtered.filter((s) => s.urgencyLevel === urgencyLevel)
    if (requestType) filtered = filtered.filter((s) => s.requestType === requestType)

    // Sort theo urgency rồi theo thời gian
    const urgencyOrder = { KHAN_CAP: 0, CAO: 1, TRUNG_BINH: 2, THAP: 3 }
    filtered.sort((a, b) => {
      const diff = urgencyOrder[a.urgencyLevel] - urgencyOrder[b.urgencyLevel]
      if (diff !== 0) return diff
      return new Date(b.submittedTime).getTime() - new Date(a.submittedTime).getTime()
    })

    const total = filtered.length
    const totalPages = Math.ceil(total / size)
    const content = filtered.slice(page * size, (page + 1) * size)

    return HttpResponse.json({
      message: 'OK',
      data: {
        content,
        totalElements: total,
        totalPages,
        page,
        size,
      },
    })
  }),

  // GET /rescue-requests/:id - chi tiết
  http.get(`${API}/rescue-requests/:id`, async ({ params }) => {
    await delay(200)
    const id = parseInt(params.id as string)
    const sos = mockSosRequests.find((s) => s.id === id)
    if (!sos) {
      return HttpResponse.json({ message: 'Không tìm thấy yêu cầu', data: null }, { status: 404 })
    }
    return HttpResponse.json({ message: 'OK', data: sos })
  }),

  // GET /rescue-requests/:id/history
  http.get(`${API}/rescue-requests/:id/history`, async ({ params }) => {
    await delay(150)
    const id = parseInt(params.id as string)
    const history = mockSosHistory
      .filter((h) => h.rescueRequestId === id)
      .sort((a, b) => new Date(a.actionTime).getTime() - new Date(b.actionTime).getTime())
    return HttpResponse.json({ message: 'OK', data: history })
  }),

  // POST /rescue-requests/:id/cancel - huỷ SOS (chỉ chủ SOS)
  http.post(`${API}/rescue-requests/:id/cancel`, async ({ params, request }) => {
    await delay(300)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const id = parseInt(params.id as string)
    const sos = mockSosRequests.find((s) => s.id === id)
    if (!sos) {
      return HttpResponse.json({ message: 'Không tìm thấy yêu cầu', data: null }, { status: 404 })
    }
    if (sos.userId !== userId) {
      return HttpResponse.json(
        { message: 'Chỉ chủ yêu cầu mới được huỷ', data: null },
        { status: 403 },
      )
    }
    if (sos.status === 'HOAN_THANH' || sos.status === 'HUY') {
      return HttpResponse.json(
        { message: 'Không thể huỷ yêu cầu ở trạng thái này', data: null },
        { status: 400 },
      )
    }
    const body = (await request.json()) as { reason?: string }
    const before = sos.status
    sos.status = 'HUY'

    mockSosHistory.push({
      id: getNextHistoryId(),
      rescueRequestId: sos.id,
      handlerId: userId,
      handlerName: getUserById(userId)?.fullname,
      action: 'HUY_YEU_CAU',
      note: body.reason,
      statusBefore: before,
      statusAfter: 'HUY',
      actionTime: new Date().toISOString(),
    })

    return HttpResponse.json({ message: 'Đã huỷ yêu cầu', data: sos })
  }),

  // POST /rescue-requests/:id/accept - chấp nhận nhiệm vụ
  http.post(`${API}/rescue-requests/:id/accept`, async ({ params, request }) => {
    await delay(300)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const id = parseInt(params.id as string)
    const sos = mockSosRequests.find((s) => s.id === id)
    if (!sos) {
      return HttpResponse.json({ message: 'Không tìm thấy yêu cầu', data: null }, { status: 404 })
    }
    if (sos.assignedMemberId !== userId) {
      return HttpResponse.json(
        { message: 'Bạn không được phân công nhiệm vụ này', data: null },
        { status: 403 },
      )
    }
    const user = getUserById(userId)
    const before = sos.status
    sos.status = 'DANG_XU_LY'

    mockSosHistory.push({
      id: getNextHistoryId(),
      rescueRequestId: sos.id,
      handlerId: userId,
      handlerName: user?.fullname,
      action: 'CHAP_NHAN_NHIEM_VU',
      statusBefore: before,
      statusAfter: 'DANG_XU_LY',
      actionTime: new Date().toISOString(),
    })
    return HttpResponse.json({ message: 'Đã chấp nhận nhiệm vụ', data: sos })
  }),

  // POST /rescue-requests/:id/reject
  http.post(`${API}/rescue-requests/:id/reject`, async ({ params, request }) => {
    await delay(300)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const id = parseInt(params.id as string)
    const sos = mockSosRequests.find((s) => s.id === id)
    if (!sos) {
      return HttpResponse.json({ message: 'Không tìm thấy yêu cầu', data: null }, { status: 404 })
    }
    if (sos.assignedMemberId !== userId) {
      return HttpResponse.json(
        { message: 'Bạn không được phân công nhiệm vụ này', data: null },
        { status: 403 },
      )
    }
    const body = (await request.json()) as { reason: string }
    const user = getUserById(userId)
    const before = sos.status
    // Trả lại trạng thái cho manager gán người khác
    sos.status = 'CHO_XU_LY'
    sos.assignedMemberId = undefined
    sos.assignedMemberName = undefined

    mockSosHistory.push({
      id: getNextHistoryId(),
      rescueRequestId: sos.id,
      handlerId: userId,
      handlerName: user?.fullname,
      action: 'TU_CHOI_NHIEM_VU',
      note: body.reason,
      statusBefore: before,
      statusAfter: 'CHO_XU_LY',
      actionTime: new Date().toISOString(),
    })
    return HttpResponse.json({ message: 'Đã từ chối nhiệm vụ', data: sos })
  }),

  // PATCH /rescue-requests/:id/status - cập nhật trạng thái (TNV hoặc manager)
  http.patch(`${API}/rescue-requests/:id/status`, async ({ params, request }) => {
    await delay(300)
    const userId = getUserIdFromToken(request.headers.get('Authorization'))
    if (!userId) {
      return HttpResponse.json({ message: 'Chưa đăng nhập', data: null }, { status: 401 })
    }
    const id = parseInt(params.id as string)
    const sos = mockSosRequests.find((s) => s.id === id)
    if (!sos) {
      return HttpResponse.json({ message: 'Không tìm thấy yêu cầu', data: null }, { status: 404 })
    }
    const body = (await request.json()) as { status: any; note?: string }
    const user = getUserById(userId)
    const before = sos.status
    sos.status = body.status
    if (body.status === 'HOAN_THANH') {
      sos.completedTime = new Date().toISOString()
    }

    mockSosHistory.push({
      id: getNextHistoryId(),
      rescueRequestId: sos.id,
      handlerId: userId,
      handlerName: user?.fullname,
      action: 'CAP_NHAT_TRANG_THAI',
      note: body.note,
      statusBefore: before,
      statusAfter: body.status,
      actionTime: new Date().toISOString(),
    })
    return HttpResponse.json({ message: 'Đã cập nhật trạng thái', data: sos })
  }),
]
