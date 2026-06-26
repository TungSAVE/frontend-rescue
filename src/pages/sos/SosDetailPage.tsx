import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Phone,
  User as UserIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { cn, formatDate } from '@/lib/utils'
import { sosApi } from '@/api/sos'
import { useAuthStore } from '@/stores/auth'
import {
  URGENCY_LABEL,
  URGENCY_COLOR,
  REQUEST_TYPE_LABEL,
  REQUEST_TYPE_ICON,
  STATUS_LABEL,
  STATUS_COLOR,
} from '@/lib/constants'

const ACTION_LABEL: Record<string, { label: string; color: string; icon: string }> = {
  TAO_YEU_CAU: { label: 'Tạo yêu cầu cứu trợ', color: 'bg-blue-500', icon: '🆘' },
  GAN_NHIEM_VU: { label: 'Phân công cứu hộ', color: 'bg-orange-500', icon: '👥' },
  CHAP_NHAN_NHIEM_VU: { label: 'Chấp nhận nhiệm vụ', color: 'bg-emerald-500', icon: '✓' },
  TU_CHOI_NHIEM_VU: { label: 'Từ chối nhiệm vụ', color: 'bg-red-500', icon: '✕' },
  CAP_NHAT_TRANG_THAI: { label: 'Cập nhật trạng thái', color: 'bg-slate-500', icon: '🔄' },
  HUY_YEU_CAU: { label: 'Huỷ yêu cầu', color: 'bg-red-500', icon: '⊘' },
}

export function SosDetailPage() {
  const { id } = useParams<{ id: string }>()
  const sosId = parseInt(id || '0')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const currentUser = useAuthStore((s) => s.user)
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const { data: sos, isLoading } = useQuery({
    queryKey: ['sos', sosId],
    queryFn: () => sosApi.getById(sosId),
    enabled: !!sosId,
  })

  const { data: history } = useQuery({
    queryKey: ['sos', sosId, 'history'],
    queryFn: () => sosApi.history(sosId),
    enabled: !!sosId,
  })

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['sos'] })
  }

  const cancelMutation = useMutation({
    mutationFn: () => sosApi.cancel(sosId),
    onSuccess: () => {
      toast.success('Đã huỷ yêu cầu')
      invalidateAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Huỷ thất bại'),
  })

  const acceptMutation = useMutation({
    mutationFn: () => sosApi.accept(sosId),
    onSuccess: () => {
      toast.success('Đã chấp nhận nhiệm vụ')
      invalidateAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Thất bại'),
  })

  const rejectMutation = useMutation({
    mutationFn: () => sosApi.reject(sosId, rejectReason),
    onSuccess: () => {
      toast.success('Đã từ chối nhiệm vụ')
      setShowRejectForm(false)
      setRejectReason('')
      invalidateAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Thất bại'),
  })

  const completeMutation = useMutation({
    mutationFn: () => sosApi.updateStatus(sosId, 'HOAN_THANH', 'Đã hoàn thành cứu trợ'),
    onSuccess: () => {
      toast.success('Đã đánh dấu hoàn thành')
      invalidateAll()
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Thất bại'),
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!sos) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-slate-600">Không tìm thấy yêu cầu</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>
            Quay lại
          </Button>
        </CardContent>
      </Card>
    )
  }

  const isOwner = currentUser?.id === sos.userId
  const isAssignedMember = currentUser?.id === sos.assignedMemberId
  const canCancel = isOwner && sos.status !== 'HOAN_THANH' && sos.status !== 'HUY'
  const canAccept = isAssignedMember && sos.status === 'DA_TIEP_NHAN'
  const canReject = isAssignedMember && sos.status === 'DA_TIEP_NHAN'
  const canComplete = isAssignedMember && sos.status === 'DANG_XU_LY'

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-3">
        <ArrowLeft className="w-4 h-4" />
        Quay lại
      </Button>

      {/* Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-4">
              <div className="text-4xl">{REQUEST_TYPE_ICON[sos.requestType]}</div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold',
                      URGENCY_COLOR[sos.urgencyLevel],
                    )}
                  >
                    {URGENCY_LABEL[sos.urgencyLevel]}
                  </span>
                  <Badge variant="outline" className={cn(STATUS_COLOR[sos.status])}>
                    {STATUS_LABEL[sos.status]}
                  </Badge>
                  <span className="text-xs text-slate-500 font-mono">#{sos.id}</span>
                </div>
                <h1 className="text-xl font-bold text-slate-900">{REQUEST_TYPE_LABEL[sos.requestType]}</h1>
                <p className="text-sm text-slate-500 mt-0.5">Gửi lúc {formatDate(sos.submittedTime)}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-wrap">
              {canAccept && (
                <Button
                  size="sm"
                  onClick={() => acceptMutation.mutate()}
                  disabled={acceptMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {acceptMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Chấp nhận
                </Button>
              )}
              {canReject && (
                <Button size="sm" variant="outline" onClick={() => setShowRejectForm(true)}>
                  <XCircle className="w-4 h-4" />
                  Từ chối
                </Button>
              )}
              {canComplete && (
                <Button
                  size="sm"
                  onClick={() => completeMutation.mutate()}
                  disabled={completeMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {completeMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Đã cứu trợ xong
                </Button>
              )}
              {canCancel && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (confirm('Bạn chắc chắn muốn huỷ yêu cầu này?')) cancelMutation.mutate()
                  }}
                  disabled={cancelMutation.isPending}
                >
                  Huỷ yêu cầu
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reject form */}
      {showRejectForm && (
        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Lý do từ chối nhiệm vụ
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              rows={3}
              placeholder="VD: Đang xử lý nhiệm vụ khác, không đủ kỹ năng, phương tiện không đến được..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setShowRejectForm(false)}>
                Huỷ
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={rejectReason.length < 5 || rejectMutation.isPending}
                onClick={() => rejectMutation.mutate()}
              >
                {rejectMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Xác nhận từ chối
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Cột chính */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mô tả tình trạng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-slate-700 whitespace-pre-wrap">{sos.content}</p>
              <div className="flex items-center gap-2 text-sm text-slate-600 pt-3 border-t border-slate-100">
                <Users className="w-4 h-4" />
                <span>
                  <strong>{sos.numberOfPeople}</strong> người cần hỗ trợ
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lịch sử xử lý</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(history || []).map((h, idx) => {
                  const meta = ACTION_LABEL[h.action] || { label: h.action, color: 'bg-slate-500', icon: '•' }
                  const isLast = idx === (history?.length || 0) - 1
                  return (
                    <div key={h.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className={cn('w-8 h-8 rounded-full text-white text-sm flex items-center justify-center', meta.color)}>
                          {meta.icon}
                        </div>
                        {!isLast && <div className="w-0.5 flex-1 bg-slate-200 my-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="font-medium text-sm">{meta.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {h.handlerName} · {formatDate(h.actionTime)}
                        </div>
                        {h.note && (
                          <div className="mt-2 p-2 bg-slate-50 rounded-md text-xs text-slate-700">{h.note}</div>
                        )}
                      </div>
                    </div>
                  )
                })}
                {history?.length === 0 && <p className="text-sm text-slate-500">Chưa có lịch sử</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Vị trí
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {sos.address && <p className="text-slate-700">{sos.address}</p>}
              <p className="font-mono text-xs text-slate-500">
                {sos.latitude.toFixed(6)}, {sos.longitude.toFixed(6)}
              </p>
              <a
                href={`https://www.google.com/maps?q=${sos.latitude},${sos.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                Mở trên Google Maps →
              </a>
            </CardContent>
          </Card>

          {sos.user && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <UserIcon className="w-4 h-4" />
                  Người gửi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <div className="font-medium">{sos.user.fullname}</div>
                  <div className="text-xs text-slate-500">@{sos.user.username}</div>
                </div>
                {sos.user.phone && (
                  <a href={`tel:${sos.user.phone}`} className="flex items-center gap-2 text-primary hover:underline">
                    <Phone className="w-3.5 h-3.5" />
                    {sos.user.phone}
                  </a>
                )}
              </CardContent>
            </Card>
          )}

          {sos.assignedGroupName && (
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader>
                <CardTitle className="text-base">Đội xử lý</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Nhóm cứu hộ</div>
                  <div className="font-medium">{sos.assignedGroupName}</div>
                </div>
                {sos.assignedMemberName && (
                  <div className="pt-2 border-t border-blue-200">
                    <div className="text-xs text-slate-500">Người xử lý trực tiếp</div>
                    <div className="font-medium">{sos.assignedMemberName}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-500 px-2">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {sos.completedTime
                ? `Hoàn thành ${formatDate(sos.completedTime)}`
                : `Gửi lúc ${formatDate(sos.submittedTime)}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
