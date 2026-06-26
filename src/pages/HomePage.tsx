import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/stores/auth'
import { AlertTriangle, Map, Siren, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROLE_LABEL } from '@/lib/constants'

export function HomePage() {
  const user = useAuthStore((s) => s.user)
  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Trang chủ</h1>
        <p className="text-slate-600">Tổng quan hoạt động cứu hộ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">SOS đang chờ</CardTitle>
            <Siren className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-slate-500 mt-1">+3 trong giờ qua</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Đang xử lý</CardTitle>
            <AlertTriangle className="w-4 h-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-slate-500 mt-1">5 đội đang hoạt động</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">TNV sẵn sàng</CardTitle>
            <Users className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">47</div>
            <p className="text-xs text-slate-500 mt-1">Trên 63 thành viên</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Khu vực thiên tai</CardTitle>
            <Map className="w-4 h-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-slate-500 mt-1">Đang theo dõi</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Hành động nhanh</CardTitle>
            <CardDescription>Các chức năng thường dùng cho vai trò của bạn</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {user.role === 'NGUOI_DAN' && (
              <>
                <Link
                  to="/sos/new"
                  className="flex items-center gap-3 p-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <Siren className="w-5 h-5 text-red-600" />
                  <div>
                    <div className="font-medium text-red-900">Gửi yêu cầu cứu trợ</div>
                    <div className="text-xs text-red-700">Khi bạn hoặc người thân cần giúp đỡ khẩn cấp</div>
                  </div>
                </Link>
                <Link
                  to="/map"
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <Map className="w-5 h-5 text-slate-600" />
                  <div>
                    <div className="font-medium">Xem bản đồ tình hình</div>
                    <div className="text-xs text-slate-600">Khu vực ngập, điểm trú ẩn gần bạn</div>
                  </div>
                </Link>
              </>
            )}

            {(!!user.groupId || user.role === 'MANAGE') && (
              <Link
                to="/missions"
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <Siren className="w-5 h-5 text-primary" />
                <div>
                  <div className="font-medium">Danh sách nhiệm vụ</div>
                  <div className="text-xs text-slate-600">Các SOS đã được gán cho bạn</div>
                </div>
              </Link>
            )}

            {user.role === 'QUAN_TRI_VIEN' && (
              <Link
                to="/admin"
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <Users className="w-5 h-5 text-slate-600" />
                <div>
                  <div className="font-medium">Trang quản trị</div>
                  <div className="text-xs text-slate-600">Duyệt nhóm, quản lý người dùng, báo cáo</div>
                </div>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Thông tin tài khoản</CardTitle>
            <CardDescription>Hồ sơ cá nhân</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Họ tên</span>
              <span className="font-medium">{user.fullname}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Tên đăng nhập</span>
              <span className="font-medium">{user.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Số điện thoại</span>
              <span className="font-medium">{user.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email</span>
              <span className="font-medium">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Vai trò</span>
              <span className="font-medium">
                {user.groupId && user.role === 'NGUOI_DAN' ? 'Thành viên nhóm' : ROLE_LABEL[user.role]}
              </span>
            </div>
            {user.groupName && (
              <div className="flex justify-between">
                <span className="text-slate-500">Nhóm cứu trợ</span>
                <span className="font-medium text-primary">{user.groupName}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Không có quyền truy cập</CardTitle>
          <CardDescription>Tài khoản của bạn không được phép xem trang này.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/" className="text-primary hover:underline">
            ← Quay về trang chủ
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
