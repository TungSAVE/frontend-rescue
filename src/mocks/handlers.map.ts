import { http, HttpResponse, delay } from 'msw'
import { mockSosRequests, mockDisasterAreas, mockReliefPoints } from './store'

const API = '/api/v1'

export const mapHandlers = [
  http.get(`${API}/map/active-sos`, async () => {
    await delay(200)
    const active = mockSosRequests.filter((s) =>
      ['CHO_XU_LY', 'DA_TIEP_NHAN', 'DANG_XU_LY'].includes(s.status),
    )
    return HttpResponse.json({ message: 'OK', data: active })
  }),

  http.get(`${API}/map/disaster-areas`, async () => {
    await delay(200)
    return HttpResponse.json({ message: 'OK', data: mockDisasterAreas })
  }),

  http.get(`${API}/map/relief-points`, async () => {
    await delay(200)
    return HttpResponse.json({ message: 'OK', data: mockReliefPoints })
  }),
]
