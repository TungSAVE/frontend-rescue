import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Loader2, MapPin, Siren, AlertTriangle, Crosshair } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { sosApi } from '@/api/sos'
import {
  URGENCY_LABEL,
  REQUEST_TYPE_LABEL,
  REQUEST_TYPE_ICON,
} from '@/lib/constants'
import type { UrgencyLevel, RequestType } from '@/types'

const schema = z.object({
  urgencyLevel: z.enum(['KHAN_CAP', 'CAO', 'TRUNG_BINH', 'THAP']),
  requestType: z.enum(['Y_TE', 'LUONG_THUC', 'NUOC_SACH', 'DI_TAN', 'CUU_HO_NGUOI', 'KHAC']),
  content: z.string().min(10, 'Mô tả tối thiểu 10 ký tự').max(1000),
  numberOfPeople: z.coerce.number().int().min(1).max(100),
  latitude: z.number().refine((v) => v !== 0, 'Vui lòng lấy vị trí GPS'),
  longitude: z.number().refine((v) => v !== 0, 'Vui lòng lấy vị trí GPS'),
  address: z.string().optional(),
})

type SosForm = z.infer<typeof schema>

const URGENCY_OPTIONS: { value: UrgencyLevel; description: string; color: string }[] = [
  { value: 'KHAN_CAP', description: 'Đe doạ tính mạng, cần cứu trong vài phút', color: 'border-red-500 bg-red-50' },
  { value: 'CAO', description: 'Tình trạng nguy hiểm, cần cứu trong vài giờ', color: 'border-orange-500 bg-orange-50' },
  { value: 'TRUNG_BINH', description: 'Cần hỗ trợ trong ngày', color: 'border-amber-500 bg-amber-50' },
  { value: 'THAP', description: 'Có thể chờ vài ngày', color: 'border-emerald-500 bg-emerald-50' },
]

const REQUEST_TYPES: RequestType[] = ['CUU_HO_NGUOI', 'Y_TE', 'LUONG_THUC', 'NUOC_SACH', 'DI_TAN', 'KHAC']

export function NewSosPage() {
  const navigate = useNavigate()
  const [gpsLoading, setGpsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SosForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      urgencyLevel: 'CAO',
      requestType: 'CUU_HO_NGUOI',
      numberOfPeople: 1,
      latitude: 0,
      longitude: 0,
      content: '',
      address: '',
    },
  })

  const lat = watch('latitude')
  const lng = watch('longitude')
  const urgency = watch('urgencyLevel')
  const reqType = watch('requestType')

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Trình duyệt không hỗ trợ định vị')
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue('latitude', pos.coords.latitude, { shouldValidate: true })
        setValue('longitude', pos.coords.longitude, { shouldValidate: true })
        setGpsLoading(false)
        toast.success(`Đã lấy được vị trí: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`)
      },
      (err) => {
        setGpsLoading(false)
        toast.error('Không lấy được vị trí: ' + err.message)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    )
  }

  // Tự động lấy vị trí khi mở trang
  useEffect(() => {
    getLocation()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const mutation = useMutation({
    mutationFn: sosApi.create,
    onSuccess: (data) => {
      toast.success(`Đã gửi SOS #${data.id}. Đội cứu hộ sẽ liên hệ ngay.`)
      navigate('/sos/my', { replace: true })
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Gửi SOS thất bại')
    },
  })

  const onSubmit = (values: SosForm) => mutation.mutate(values)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <Siren className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gửi yêu cầu cứu trợ</h1>
          <p className="text-slate-600">Cung cấp thông tin đầy đủ để đội cứu hộ tiếp cận nhanh nhất</p>
        </div>
      </div>

      <div className="flex gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-900">
          <p className="font-medium">Lưu ý quan trọng</p>
          <p className="mt-1">
            Nếu đang trong tình huống nguy hiểm tính mạng, hãy gọi <strong>114</strong> (PCCC) hoặc <strong>112</strong> (cứu hộ) đồng thời gửi SOS qua hệ thống.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Mức độ khẩn cấp */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Mức độ khẩn cấp</CardTitle>
            <CardDescription>Chọn đúng mức để đội cứu hộ ưu tiên xử lý</CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              control={control}
              name="urgencyLevel"
              render={({ field }) => (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {URGENCY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => field.onChange(opt.value)}
                      className={cn(
                        'p-3 border-2 rounded-lg text-left transition-all',
                        field.value === opt.value
                          ? opt.color
                          : 'border-slate-200 hover:border-slate-300',
                      )}
                    >
                      <div className="font-semibold text-sm">{URGENCY_LABEL[opt.value]}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{opt.description}</div>
                    </button>
                  ))}
                </div>
              )}
            />
            {errors.urgencyLevel && <p className="text-xs text-red-600 mt-2">{errors.urgencyLevel.message}</p>}
          </CardContent>
        </Card>

        {/* Loại nhu cầu */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Loại nhu cầu</CardTitle>
            <CardDescription>Cần hỗ trợ gì?</CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              control={control}
              name="requestType"
              render={({ field }) => (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {REQUEST_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => field.onChange(t)}
                      className={cn(
                        'p-3 border-2 rounded-lg text-center transition-all',
                        field.value === t
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-slate-200 hover:border-slate-300',
                      )}
                    >
                      <div className="text-2xl">{REQUEST_TYPE_ICON[t]}</div>
                      <div className="text-xs font-medium mt-1">{REQUEST_TYPE_LABEL[t]}</div>
                    </button>
                  ))}
                </div>
              )}
            />
          </CardContent>
        </Card>

        {/* Vị trí */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">3. Vị trí của bạn</CardTitle>
            <CardDescription>Đội cứu hộ sẽ đến đây</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button type="button" variant="outline" onClick={getLocation} disabled={gpsLoading} className="w-full">
              {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crosshair className="w-4 h-4" />}
              {gpsLoading ? 'Đang lấy vị trí...' : 'Lấy vị trí hiện tại'}
            </Button>

            {lat !== 0 && lng !== 0 && (
              <div className="flex items-start gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-md text-sm">
                <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <div className="text-emerald-900">
                  <div className="font-medium">Vị trí GPS đã lấy thành công</div>
                  <div className="font-mono text-xs mt-0.5">
                    {lat.toFixed(6)}, {lng.toFixed(6)}
                  </div>
                </div>
              </div>
            )}

            {errors.latitude && <p className="text-xs text-red-600">{errors.latitude.message}</p>}

            <div className="space-y-1.5">
              <Label htmlFor="address">Địa chỉ chi tiết (tuỳ chọn)</Label>
              <Input
                id="address"
                placeholder="VD: Tầng 3, tòa nhà số 5 ngõ 123 Mễ Trì..."
                {...register('address')}
              />
              <p className="text-xs text-slate-500">
                Ghi mô tả vị trí cụ thể (tầng, phòng, mốc dễ nhận biết) để đội cứu hộ tìm chính xác
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Mô tả */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">4. Mô tả tình trạng</CardTitle>
            <CardDescription>Càng chi tiết càng tốt</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="content">Tình trạng *</Label>
              <Textarea
                id="content"
                rows={4}
                placeholder="VD: Cả gia đình 4 người bị kẹt trên tầng 3, nước đang dâng cao. Có cụ già 80 tuổi và trẻ em..."
                {...register('content')}
              />
              {errors.content && <p className="text-xs text-red-600">{errors.content.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="numberOfPeople">Số người cần hỗ trợ *</Label>
              <Input
                id="numberOfPeople"
                type="number"
                min={1}
                max={100}
                className="w-32"
                {...register('numberOfPeople')}
              />
              {errors.numberOfPeople && <p className="text-xs text-red-600">{errors.numberOfPeople.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center justify-between gap-3 sticky bottom-0 bg-white p-4 border-t border-slate-200 -mx-6 -mb-6 md:relative md:bg-transparent md:p-0 md:border-0 md:mx-0 md:mb-0">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Huỷ
          </Button>
          <Button type="submit" size="lg" disabled={mutation.isPending} className="bg-red-600 hover:bg-red-700">
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <Siren className="w-4 h-4" />
                Gửi yêu cầu cứu trợ
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
