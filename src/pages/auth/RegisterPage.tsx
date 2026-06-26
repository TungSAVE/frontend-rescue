import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Siren, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authApi } from '@/api/auth'
import { toast } from 'sonner'

const schema = z
  .object({
    fullname: z.string().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
    username: z
      .string()
      .min(3, 'Tên đăng nhập tối thiểu 3 ký tự')
      .max(50)
      .regex(/^[a-zA-Z0-9_]+$/, 'Chỉ chứa chữ, số, gạch dưới'),
    phone: z
      .string()
      .min(10, 'Số điện thoại tối thiểu 10 ký tự')
      .max(15)
      .regex(/^[0-9+]+$/, 'Số điện thoại chỉ chứa số'),
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

type RegisterForm = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: RegisterForm) => {
    setIsLoading(true)
    try {
      await authApi.register({
        fullname: values.fullname,
        username: values.username,
        phone: values.phone,
        email: values.email,
        password: values.password,
      })
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.')
      navigate('/login', { replace: true })
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Đăng ký thất bại'
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-3 shadow-lg">
            <Siren className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Rescue</h1>
          <p className="text-sm text-slate-600 mt-1">Hệ thống cứu hộ thiên tai</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader>
            <CardTitle>Đăng ký tài khoản</CardTitle>
            <CardDescription>Tạo tài khoản người dân để bắt đầu</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="fullname">Họ và tên</Label>
                <Input id="fullname" placeholder="Nguyễn Văn A" {...register('fullname')} />
                {errors.fullname && <p className="text-xs text-red-600">{errors.fullname.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="username">Tên đăng nhập</Label>
                <Input id="username" placeholder="nguyenvana" {...register('username')} />
                {errors.username && <p className="text-xs text-red-600">{errors.username.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input id="phone" type="tel" placeholder="0901234567" {...register('phone')} />
                  {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="abc@example.com" {...register('email')} />
                  {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="password">Mật khẩu</Label>
                  <Input id="password" type="password" placeholder="••••••" {...register('password')} />
                  {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Xác nhận</Label>
                  <Input id="confirmPassword" type="password" placeholder="••••••" {...register('confirmPassword')} />
                  {errors.confirmPassword && (
                    <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Đăng ký
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-200 text-center text-sm text-slate-600">
              Đã có tài khoản?{' '}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Đăng nhập
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
