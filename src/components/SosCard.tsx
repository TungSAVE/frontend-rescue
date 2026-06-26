import { Link } from 'react-router-dom'
import { MapPin, Clock, Users, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn, formatDate } from '@/lib/utils'
import {
  URGENCY_LABEL,
  URGENCY_COLOR,
  REQUEST_TYPE_LABEL,
  REQUEST_TYPE_ICON,
  STATUS_LABEL,
  STATUS_COLOR,
} from '@/lib/constants'
import type { RescueRequest } from '@/types'

interface SosCardProps {
  sos: RescueRequest
  showActions?: boolean
}

export function SosCard({ sos }: SosCardProps) {
  return (
    <Link
      to={`/sos/${sos.id}`}
      className="block bg-white border border-slate-200 rounded-lg hover:border-primary hover:shadow-md transition-all"
    >
      <div className="p-4 space-y-3">
        {/* Header: urgency + status */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
                URGENCY_COLOR[sos.urgencyLevel],
              )}
            >
              {URGENCY_LABEL[sos.urgencyLevel]}
            </span>
            <Badge variant="outline" className={cn('text-xs', STATUS_COLOR[sos.status])}>
              {STATUS_LABEL[sos.status]}
            </Badge>
            <span className="text-xs text-slate-500 font-mono">#{sos.id}</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
        </div>

        {/* Type + content */}
        <div className="flex gap-3">
          <div className="text-3xl flex-shrink-0">{REQUEST_TYPE_ICON[sos.requestType]}</div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-slate-900">{REQUEST_TYPE_LABEL[sos.requestType]}</div>
            <p className="text-sm text-slate-600 line-clamp-2 mt-0.5">{sos.content}</p>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
          {sos.address && (
            <div className="flex items-center gap-1 min-w-0">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate max-w-[200px]">{sos.address}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>{sos.numberOfPeople} người</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDate(sos.submittedTime)}</span>
          </div>
        </div>

        {/* Assigned */}
        {sos.assignedMemberName && (
          <div className="text-xs text-slate-600 pt-2 border-t border-slate-100">
            Đang xử lý: <span className="font-medium text-slate-900">{sos.assignedMemberName}</span>
            {sos.assignedGroupName && <span className="text-slate-500"> · {sos.assignedGroupName}</span>}
          </div>
        )}
      </div>
    </Link>
  )
}
