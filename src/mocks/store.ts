import type {
  RescueRequest,
  RescueRequestHistory,
  RescueGroup,
  GroupMember,
  DisasterArea,
  ReliefPoint,
  User,
} from '@/types'

// =============================================================================
// MOCK STORE — Database giả lập trong memory
// Sẽ reset khi reload trang
// =============================================================================

export const mockUsers: (User & { password: string })[] = [
  {
    id: 1,
    fullname: 'Nguyễn Văn Dân',
    username: 'nguoidan',
    email: 'dan@example.com',
    phone: '0900000001',
    password: '123456',
    role: 'NGUOI_DAN',
    status: 'ACTIVE',
    createdDate: '2026-01-01T00:00:00',
    address: 'Hà Nội',
  },
  {
    id: 2,
    fullname: 'Trần Thị Tình Nguyện',
    username: 'tnv',
    email: 'tnv@example.com',
    phone: '0900000002',
    password: '123456',
    role: 'NGUOI_DAN', // thành viên nhóm vẫn là NGUOI_DAN ở role, nhưng có groupId
    groupId: 1,
    groupName: 'Đội cứu hộ Hà Nội',
    status: 'ACTIVE',
    createdDate: '2026-01-01T00:00:00',
  },
  {
    id: 3,
    fullname: 'Lê Văn Trưởng Nhóm',
    username: 'manager',
    email: 'manager@example.com',
    phone: '0900000003',
    password: '123456',
    role: 'MANAGE',
    groupId: 1,
    groupName: 'Đội cứu hộ Hà Nội',
    status: 'ACTIVE',
    createdDate: '2026-01-01T00:00:00',
  },
  {
    id: 4,
    fullname: 'Phạm Quản Trị',
    username: 'admin',
    email: 'admin@example.com',
    phone: '0900000099',
    password: '123456',
    role: 'QUAN_TRI_VIEN',
    status: 'ACTIVE',
    createdDate: '2026-01-01T00:00:00',
  },
]

export const mockGroups: RescueGroup[] = [
  {
    id: 1,
    name: 'Đội cứu hộ Hà Nội',
    code: 'HN-01',
    description: 'Đội cứu hộ trung tâm Hà Nội',
    groupType: 'DOI_CUU_HO_CHUYEN_NGHIEP',
    areaScope: 'Hà Nội',
    leaderId: 3,
    maxMembers: 30,
    currentMembers: 12,
    status: 'HOAT_DONG',
    createdDate: '2026-01-01T00:00:00',
  },
  {
    id: 2,
    name: 'Nhóm tình nguyện Quảng Bình',
    code: 'QB-01',
    description: 'Nhóm tình nguyện hỗ trợ vùng lũ Quảng Bình',
    groupType: 'NHOM_TINH_NGUYEN',
    areaScope: 'Quảng Bình',
    maxMembers: 50,
    currentMembers: 23,
    status: 'HOAT_DONG',
    createdDate: '2026-01-01T00:00:00',
  },
]

export const mockDisasterAreas: DisasterArea[] = [
  {
    id: 1,
    name: 'Vùng ngập Mỹ Đình',
    code: 'FLOOD-HN-01',
    province: 'Hà Nội',
    district: 'Nam Từ Liêm',
    ward: 'Mỹ Đình 2',
    latitude: 21.0285,
    longitude: 105.7826,
    radius: 2000,
    disasterType: 'LU_LUT',
    severityLevel: 'CAO',
    status: 'DANG_DIEN_RA',
    description: 'Mưa lớn kéo dài 3 ngày gây ngập sâu',
    startTime: '2026-05-20T08:00:00',
  },
  {
    id: 2,
    name: 'Sạt lở Sapa',
    code: 'LANDSLIDE-LC-01',
    province: 'Lào Cai',
    district: 'Sa Pa',
    latitude: 22.3364,
    longitude: 103.8442,
    radius: 1500,
    disasterType: 'SAT_LO',
    severityLevel: 'RAT_CAO',
    status: 'DANG_DIEN_RA',
    startTime: '2026-05-22T15:30:00',
  },
]

export const mockReliefPoints: ReliefPoint[] = [
  {
    id: 1,
    name: 'Trường Tiểu học Mỹ Đình',
    code: 'SHELTER-01',
    type: 'NOI_TRU_AN',
    address: '123 Phạm Hùng, Mỹ Đình, Hà Nội',
    latitude: 21.0312,
    longitude: 105.7798,
    capacity: 200,
    currentOccupancy: 87,
    contactPerson: 'Ông Trần Văn A',
    contactPhone: '0901111111',
    status: 'HOAT_DONG',
  },
  {
    id: 2,
    name: 'Kho cứu trợ Trung tâm Hà Nội',
    code: 'WAREHOUSE-01',
    type: 'KHO_CUU_TRO',
    address: '45 Nguyễn Trãi, Thanh Xuân, Hà Nội',
    latitude: 21.0078,
    longitude: 105.815,
    contactPerson: 'Bà Nguyễn Thị B',
    contactPhone: '0902222222',
    status: 'HOAT_DONG',
  },
  {
    id: 3,
    name: 'Trạm y tế Mỹ Đình',
    code: 'MEDICAL-01',
    type: 'TRAM_Y_TE',
    address: '78 Trần Duy Hưng, Cầu Giấy, Hà Nội',
    latitude: 21.0162,
    longitude: 105.7964,
    contactPerson: 'BS. Lê Văn C',
    contactPhone: '0903333333',
    status: 'HOAT_DONG',
  },
]

// SOS mẫu
export const mockSosRequests: RescueRequest[] = [
  {
    id: 1,
    userId: 1,
    user: mockUsers[0],
    disasterAreaId: 1,
    latitude: 21.0295,
    longitude: 105.7816,
    address: 'Tòa nhà Keangnam, Mỹ Đình, Hà Nội',
    urgencyLevel: 'KHAN_CAP',
    requestType: 'CUU_HO_NGUOI',
    content: 'Cả gia đình 4 người bị kẹt trên tầng 3, nước đang dâng cao, không thể tự thoát ra. Có cụ già 80 tuổi và trẻ em 5 tuổi.',
    numberOfPeople: 4,
    status: 'CHO_XU_LY',
    submittedTime: '2026-05-23T14:32:00',
  },
  {
    id: 2,
    userId: 1,
    user: mockUsers[0],
    disasterAreaId: 1,
    latitude: 21.0301,
    longitude: 105.7842,
    address: 'Khu đô thị Mỹ Đình 1, Hà Nội',
    urgencyLevel: 'CAO',
    requestType: 'Y_TE',
    content: 'Người thân bị thương ở chân, mất máu nhiều, cần băng bó gấp.',
    numberOfPeople: 1,
    status: 'DA_TIEP_NHAN',
    submittedTime: '2026-05-23T13:15:00',
    assignedGroupId: 1,
    assignedGroupName: 'Đội cứu hộ Hà Nội',
    assignedMemberId: 2,
    assignedMemberName: 'Trần Thị Tình Nguyện',
  },
  {
    id: 3,
    userId: 1,
    user: mockUsers[0],
    disasterAreaId: 1,
    latitude: 21.027,
    longitude: 105.78,
    address: 'Ngõ 15 Mễ Trì, Hà Nội',
    urgencyLevel: 'TRUNG_BINH',
    requestType: 'LUONG_THUC',
    content: 'Hết lương thực 2 ngày, cần mì gói, bánh mì cho 6 người.',
    numberOfPeople: 6,
    status: 'DANG_XU_LY',
    submittedTime: '2026-05-22T18:00:00',
    assignedGroupId: 1,
    assignedGroupName: 'Đội cứu hộ Hà Nội',
    assignedMemberId: 2,
    assignedMemberName: 'Trần Thị Tình Nguyện',
  },
  {
    id: 4,
    userId: 1,
    user: mockUsers[0],
    disasterAreaId: 1,
    latitude: 21.0250,
    longitude: 105.7780,
    address: 'Đại lộ Thăng Long, Hà Nội',
    urgencyLevel: 'THAP',
    requestType: 'NUOC_SACH',
    content: 'Cần thêm nước sạch cho 3 người.',
    numberOfPeople: 3,
    status: 'HOAN_THANH',
    submittedTime: '2026-05-22T10:00:00',
    completedTime: '2026-05-22T12:30:00',
    assignedGroupId: 1,
    assignedGroupName: 'Đội cứu hộ Hà Nội',
    assignedMemberId: 2,
    assignedMemberName: 'Trần Thị Tình Nguyện',
  },
]

export const mockSosHistory: RescueRequestHistory[] = [
  {
    id: 1,
    rescueRequestId: 2,
    handlerId: 1,
    handlerName: 'Nguyễn Văn Dân',
    action: 'TAO_YEU_CAU',
    statusBefore: undefined,
    statusAfter: 'CHO_XU_LY',
    actionTime: '2026-05-23T13:15:00',
  },
  {
    id: 2,
    rescueRequestId: 2,
    handlerId: 3,
    handlerName: 'Lê Văn Trưởng Nhóm',
    action: 'GAN_NHIEM_VU',
    note: 'Gán cho Trần Thị Tình Nguyện',
    statusBefore: 'CHO_XU_LY',
    statusAfter: 'DA_TIEP_NHAN',
    actionTime: '2026-05-23T13:22:00',
  },
  {
    id: 3,
    rescueRequestId: 2,
    handlerId: 2,
    handlerName: 'Trần Thị Tình Nguyện',
    action: 'CHAP_NHAN_NHIEM_VU',
    note: 'Đang trên đường đến hiện trường',
    actionTime: '2026-05-23T13:25:00',
  },
]

// Auto-increment ID generator
let nextSosId = mockSosRequests.length + 1
let nextHistoryId = mockSosHistory.length + 1
export const getNextSosId = () => nextSosId++
export const getNextHistoryId = () => nextHistoryId++

// Helper extract userId from mock JWT
export function getUserIdFromToken(authHeader: string | null): number | null {
  if (!authHeader?.startsWith('Bearer ')) return null
  const token = authHeader.substring(7)
  const m = token.match(/mock-jwt-token-(\d+)-/)
  return m ? parseInt(m[1]) : null
}

export function getUserById(id: number): User | undefined {
  const u = mockUsers.find((x) => x.id === id)
  if (!u) return undefined
  const { password, ...rest } = u
  return rest
}
