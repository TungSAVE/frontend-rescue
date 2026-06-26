import { setupWorker } from 'msw/browser'
import { authHandlers } from './handlers.auth'
import { sosHandlers } from './handlers.sos'
import { mapHandlers } from './handlers.map'

export const worker = setupWorker(...authHandlers, ...sosHandlers, ...mapHandlers)
