import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/button'
import {
  AlertCircle,
  Bell,
  Home,
  LogOut,
  Map,
  Shield,
  Siren,
  User as UserIcon,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { authApi } from '@/api/auth'
import { ROLE_LABEL } from '@/lib/constants'
import type { User } from '@/types'

interface MenuItem {
  label: string
  icon: React.ElementType
  path: string
  visible: (u: User) => boolean
}

const isMember = (u: User) => !!u.groupId
const isManager = (u: User) => u.role === 'MANAGE'
const isAdmin = (u: User) => u.role === 'QUAN_TRI_VIEN'

const MENU_ITEMS: MenuItem[] = [
  { label: 'Trang chủ', icon: Home, path: '/', visible: () => true },
  { label: 'Bản đồ', icon: Map, path: '/map', visible: () => true },
  { label: 'Gửi SOS', icon: Siren, path: '/sos/new', visible: () => true },
  { label: 'SOS của tôi', icon: AlertCircle, path: '/sos/my', visible: () => true },
  { label: 'Nhiệm vụ', icon: Shield, path: '/missions', visible: (u) => isMember(u) || isManager(u) },
  { label: 'Quản lý nhóm', icon: Users, path: '/manager/group', visible: (u) => isManager(u) },
  { label: 'Quản trị', icon: Shield, path: '/admin', visible: (u) => isAdmin(u) },
]

export function MainLayout() {
  const { user, clearAuth } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      // ignore
    }
    clearAuth()
    navigate('/login', { replace: true })
  }

  if (!user) return null

  const menus = MENU_ITEMS.filter((m) => m.visible(user))

  // Role hiển thị: nếu có groupId mà role là NGUOI_DAN → hiển thị "Thành viên nhóm"
  const displayRole = user.groupId && user.role === 'NGUOI_DAN' ? 'Thành viên nhóm' : ROLE_LABEL[user.role]

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Siren className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">Rescue</span>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menus.map((item) => {
            const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user.fullname}</div>
              <div className="text-xs text-slate-500 truncate">{displayRole}</div>
              {user.groupName && (
                <div className="text-xs text-primary truncate">{user.groupName}</div>
              )}
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start mt-1" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Đăng xuất
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <div className="text-sm text-slate-500">
            Xin chào, <span className="font-medium text-slate-900">{user.fullname}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
