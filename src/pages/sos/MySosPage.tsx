import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plus, Loader2, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SosCard } from '@/components/SosCard'
import { sosApi } from '@/api/sos'
import { cn } from '@/lib/utils'
import { STATUS_LABEL } from '@/lib/constants'
import type { RescueRequestStatus } from '@/types'

const TABS: { key: 'ALL' | RescueRequestStatus; label: string }[] = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'CHO_XU_LY', label: STATUS_LABEL.CHO_XU_LY },
  { key: 'DA_TIEP_NHAN', label: STATUS_LABEL.DA_TIEP_NHAN },
  { key: 'DANG_XU_LY', label: STATUS_LABEL.DANG_XU_LY },
  { key: 'HOAN_THANH', label: STATUS_LABEL.HOAN_THANH },
  { key: 'HUY', label: STATUS_LABEL.HUY },
]

export function MySosPage() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['key']>('ALL')

  const { data, isLoading } = useQuery({
    queryKey: ['sos', 'mine', activeTab],
    queryFn: () =>
      sosApi.list({
        scope: 'mine',
        status: activeTab === 'ALL' ? undefined : activeTab,
        page: 0,
        size: 50,
      }),
  })

  const list = data?.content || []

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">SOS của tôi</h1>
          <p className="text-slate-600">Theo dõi tình trạng các yêu cầu cứu trợ bạn đã gửi</p>
        </div>
        <Button asChild className="bg-red-600 hover:bg-red-700">
          <Link to="/sos/new">
            <Plus className="w-4 h-4" />
            Gửi SOS mới
          </Link>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap',
              activeTab === tab.key
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-600 hover:text-slate-900',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-slate-600">Chưa có yêu cầu cứu trợ nào</p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link to="/sos/new">Gửi SOS đầu tiên</Link>
          </Button>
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
