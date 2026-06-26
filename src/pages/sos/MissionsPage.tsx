import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, Shield, Inbox } from 'lucide-react'
import { SosCard } from '@/components/SosCard'
import { sosApi } from '@/api/sos'
import { cn } from '@/lib/utils'

const TABS = [
  { key: 'DA_TIEP_NHAN' as const, label: 'Chờ chấp nhận', desc: 'SOS vừa được phân công cho bạn' },
  { key: 'DANG_XU_LY' as const, label: 'Đang xử lý', desc: 'SOS bạn đang đi cứu hộ' },
  { key: 'HOAN_THANH' as const, label: 'Đã hoàn thành', desc: 'Lịch sử nhiệm vụ' },
]

export function MissionsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('DA_TIEP_NHAN')

  const { data, isLoading } = useQuery({
    queryKey: ['sos', 'assigned', tab],
    queryFn: () => sosApi.list({ scope: 'assigned', status: tab, size: 50 }),
  })

  const list = data?.content || []
  const currentTab = TABS.find((t) => t.key === tab)!

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Nhiệm vụ của tôi</h1>
          <p className="text-slate-600">Các SOS bạn được phân công xử lý</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap',
              tab === t.key ? 'border-primary text-primary' : 'border-transparent text-slate-600 hover:text-slate-900',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-slate-600">{currentTab.desc}</p>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-slate-600">Không có nhiệm vụ nào</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {list.map((sos) => (
            <SosCard key={sos.id} sos={sos} />
          ))}
        </div>
      )}
    </div>
  )
}
