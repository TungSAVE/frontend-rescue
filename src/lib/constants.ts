import type {
  UrgencyLevel,
  RequestType,
  RescueRequestStatus,
  UserRole,
  GroupType,
  DisasterType,
  ReliefPointType,
} from '@/types'

export const URGENCY_LABEL: Record<UrgencyLevel, string> = {
  KHAN_CAP: 'Khẩn cấp',
  CAO: 'Cao',
  TRUNG_BINH: 'Trung bình',
  THAP: 'Thấp',
}

export const URGENCY_COLOR: Record<UrgencyLevel, string> = {
  KHAN_CAP: 'bg-red-600 text-white',
  CAO: 'bg-orange-500 text-white',
  TRUNG_BINH: 'bg-amber-500 text-white',
  THAP: 'bg-emerald-500 text-white',
}

export const URGENCY_DOT: Record<UrgencyLevel, string> = {
  KHAN_CAP: 'bg-red-600',
  CAO: 'bg-orange-500',
  TRUNG_BINH: 'bg-amber-500',
  THAP: 'bg-emerald-500',
}

export const REQUEST_TYPE_LABEL: Record<RequestType, string> = {
  Y_TE: 'Y tế',
  LUONG_THUC: 'Lương thực',
  NUOC_SACH: 'Nước sạch',
  DI_TAN: 'Di tản',
  CUU_HO_NGUOI: 'Cứu hộ người',
  KHAC: 'Khác',
}

export const REQUEST_TYPE_ICON: Record<RequestType, string> = {
  Y_TE: '🚑',
  LUONG_THUC: '🍚',
  NUOC_SACH: '💧',
  DI_TAN: '🚤',
  CUU_HO_NGUOI: '🆘',
  KHAC: '📦',
}

export const STATUS_LABEL: Record<RescueRequestStatus, string> = {
  CHO_XU_LY: 'Chờ xử lý',
  DA_TIEP_NHAN: 'Đã tiếp nhận',
  DANG_XU_LY: 'Đang xử lý',
  HOAN_THANH: 'Hoàn thành',
  HUY: 'Đã huỷ',
}

export const STATUS_COLOR: Record<RescueRequestStatus, string> = {
  CHO_XU_LY: 'bg-slate-100 text-slate-700 border-slate-200',
  DA_TIEP_NHAN: 'bg-blue-100 text-blue-700 border-blue-200',
  DANG_XU_LY: 'bg-orange-100 text-orange-700 border-orange-200',
  HOAN_THANH: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  HUY: 'bg-red-100 text-red-700 border-red-200',
}

export const ROLE_LABEL: Record<UserRole, string> = {
  NGUOI_DAN: 'Người dân',
  MANAGE: 'Trưởng nhóm',
  QUAN_TRI_VIEN: 'Quản trị viên',
}

export const GROUP_TYPE_LABEL: Record<GroupType, string> = {
  DOI_CUU_HO_CHUYEN_NGHIEP: 'Đội cứu hộ chuyên nghiệp',
  NHOM_TINH_NGUYEN: 'Nhóm tình nguyện',
  NHOM_Y_TE: 'Nhóm y tế',
  NHOM_VAN_CHUYEN: 'Nhóm vận chuyển',
  NHOM_HAU_CAN: 'Nhóm hậu cần',
}

export const DISASTER_TYPE_LABEL: Record<DisasterType, string> = {
  LU_LUT: 'Lũ lụt',
  SAT_LO: 'Sạt lở',
  BAO: 'Bão',
  DONG_DAT: 'Động đất',
}

export const RELIEF_POINT_TYPE_LABEL: Record<ReliefPointType, string> = {
  NOI_TRU_AN: 'Nơi trú ẩn',
  KHO_CUU_TRO: 'Kho cứu trợ',
  TRAM_Y_TE: 'Trạm y tế',
  DIEM_TAP_KET: 'Điểm tập kết',
}
