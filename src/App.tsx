import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { HomePage, UnauthorizedPage } from '@/pages/HomePage'
import { MapPage } from '@/pages/MapPage'
import { NewSosPage } from '@/pages/sos/NewSosPage'
import { MySosPage } from '@/pages/sos/MySosPage'
import { SosDetailPage } from '@/pages/sos/SosDetailPage'
import { MissionsPage } from '@/pages/sos/MissionsPage'
import { MainLayout } from '@/components/layout/MainLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30 * 1000, retry: 1, refetchOnWindowFocus: false },
  },
})

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-slate-600">Trang này sẽ được phát triển trong các phase tiếp theo.</p>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Protected - layout chính */}
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/" element={<HomePage />} />
            <Route path="/map" element={<MapPage />} />

            {/* SOS routes */}
            <Route path="/sos/new" element={<NewSosPage />} />
            <Route path="/sos/my" element={<MySosPage />} />
            <Route path="/sos/:id" element={<SosDetailPage />} />

            {/* Member/Manager only */}
            <Route path="/missions" element={<MissionsPage />} />

            <Route
              path="/manager/*"
              element={
                <ProtectedRoute roles={['MANAGE']}>
                  <PlaceholderPage title="Quản lý nhóm (Phase 4)" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute roles={['QUAN_TRI_VIEN']}>
                  <PlaceholderPage title="Quản trị (Phase 4)" />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  )
}
