// =============================================================================
// TYPES theo schema chuẩn đồ án
// =============================================================================

// --- USER & ROLE ---
// Chốt 3 role: NGUOI_DAN (mặc định), MANAGE (trưởng nhóm), QUAN_TRI_VIEN (admin)
// Thành viên nhóm không có role riêng, check qua bảng group_member (có groupId)
export type UserRole = 'NGUOI_DAN' | 'MANAGE' | 'QUAN_TRI_VIEN'
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED'

export interface User {
  id: number
  fullname: string
  username: string
  email: string
  phone: string
  address?: string
  avatarUrl?: string
  latitude?: number
  longitude?: number
  role: UserRole
  status: UserStatus
  createdDate: string
  lastModifiedDate?: string
  // Nếu có groupId => user đang thuộc nhóm cứu trợ này
  groupId?: number
  groupName?: string
}

export interface AuthResponse {
  token: string
  refreshToken?: string
  user: User
}

export interface ApiResponse<T> {
  message: string
  data: T
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  size: number
}

// --- RESCUE REQUEST (SOS) ---
export type UrgencyLevel = 'KHAN_CAP' | 'CAO' | 'TRUNG_BINH' | 'THAP'
export type RequestType =
  | 'Y_TE'
  | 'LUONG_THUC'
  | 'NUOC_SACH'
  | 'DI_TAN'
  | 'CUU_HO_NGUOI'
  | 'KHAC'
export type RescueRequestStatus =
  | 'CHO_XU_LY'
  | 'DA_TIEP_NHAN'
  | 'DANG_XU_LY'
  | 'HOAN_THANH'
  | 'HUY'

export interface RescueRequest {
  id: number
  userId: number
  user?: User
  disasterAreaId?: number
  latitude: number
  longitude: number
  address?: string
  urgencyLevel: UrgencyLevel
  requestType: RequestType
  content: string
  numberOfPeople: number
  imageUrl?: string
  videoUrl?: string
  status: RescueRequestStatus
  submittedTime: string
  assignedGroupId?: number
  assignedGroupName?: string
  assignedMemberId?: number
  assignedMemberName?: string
  completedTime?: string
}

export interface RescueRequestHistory {
  id: number
  rescueRequestId: number
  handlerId?: number
  handlerName?: string
  action: string
  note?: string
  statusBefore?: RescueRequestStatus
  statusAfter?: RescueRequestStatus
  actionTime: string
}

// --- RESCUE GROUP ---
export type GroupType =
  | 'DOI_CUU_HO_CHUYEN_NGHIEP'
  | 'NHOM_TINH_NGUYEN'
  | 'NHOM_Y_TE'
  | 'NHOM_VAN_CHUYEN'
  | 'NHOM_HAU_CAN'
export type GroupStatus = 'HOAT_DONG' | 'TAM_NGUNG' | 'GIAI_TAN'

export interface RescueGroup {
  id: number
  name: string
  code: string
  description?: string
  groupType: GroupType
  areaScope?: string
  leaderId?: number
  leader?: User
  maxMembers?: number
  currentMembers: number
  status: GroupStatus
  contactInfo?: string
  logoUrl?: string
  createdDate: string
}

export type ReadyStatus = 'SAN_SANG' | 'DANG_LAM_NHIEM_VU' | 'OFFLINE'
export type MemberStatus = 'DANG_HOAT_DONG' | 'DA_ROI'

export interface GroupMember {
  id: number
  userId: number
  user?: User
  groupId: number
  skills?: string
  vehicle?: string
  certification?: string
  readyStatus: ReadyStatus
  currentLatitude?: number
  currentLongitude?: number
  lastActiveTime?: string
  joinedAt: string
  leftAt?: string
  status: MemberStatus
}

export type MembershipRequestStatus = 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI' | 'DA_HUY'

export interface GroupMembershipRequest {
  id: number
  userId: number
  user?: User
  groupId: number
  group?: RescueGroup
  skills?: string
  experience?: string
  vehicle?: string
  certification?: string
  motivation?: string
  attachedDocuments?: string
  status: MembershipRequestStatus
  reviewedBy?: number
  reviewedByName?: string
  reviewedAt?: string
  rejectReason?: string
  createdDate: string
}

// --- DISASTER AREA ---
export type DisasterType = 'LU_LUT' | 'SAT_LO' | 'BAO' | 'DONG_DAT'
export type SeverityLevel = 'THAP' | 'TRUNG_BINH' | 'CAO' | 'RAT_CAO'
export type DisasterStatus = 'DANG_DIEN_RA' | 'DA_KIEM_SOAT' | 'KET_THUC'

export interface DisasterArea {
  id: number
  name: string
  code: string
  province?: string
  district?: string
  ward?: string
  latitude: number
  longitude: number
  radius?: number
  polygonGeojson?: string
  disasterType: DisasterType
  severityLevel: SeverityLevel
  damageLevel?: string
  status: DisasterStatus
  description?: string
  startTime: string
  endTime?: string
}

// --- RELIEF POINT ---
export type ReliefPointType = 'NOI_TRU_AN' | 'KHO_CUU_TRO' | 'TRAM_Y_TE' | 'DIEM_TAP_KET'

export interface ReliefPoint {
  id: number
  name: string
  code: string
  type: ReliefPointType
  address?: string
  latitude: number
  longitude: number
  capacity?: number
  currentOccupancy?: number
  contactPerson?: string
  contactPhone?: string
  managedByGroupId?: number
  status: 'HOAT_DONG' | 'DAY' | 'TAM_DONG'
  description?: string
}

// --- NOTIFICATION ---
export type NotificationType =
  | 'CANH_BAO_KHAN_CAP'
  | 'CAP_NHAT_TINH_HINH'
  | 'PHAN_CONG'
  | 'DUYET_NHOM'
  | 'TIN_NHAN'

export interface Notification {
  id: number
  userId: number
  title: string
  content: string
  type: NotificationType
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
  referenceType?: string
  referenceId?: number
  isRead: boolean
  sentTime: string
}

// --- CHAT ---
export type MessageType = 'TEXT' | 'IMAGE' | 'LOCATION' | 'SYSTEM'
export type ConversationContextType = 'SOS_MISSION' | 'DIRECT'

export interface Conversation {
  id: number
  user1Id: number
  user2Id: number
  otherUser?: User
  contextType: ConversationContextType
  contextId?: number
  lastMessageId?: number
  lastMessageContent?: string
  lastMessageTime?: string
  unreadCount?: number
  status: 'HOAT_DONG' | 'DA_DONG'
}

export interface ChatMessage {
  id: number
  conversationId: number
  senderId: number
  sender?: User
  content: string
  messageType: MessageType
  attachmentUrl?: string
  attachmentType?: string
  replyToMessageId?: number
  isEdited: boolean
  isDeleted: boolean
  sentTime: string
}

// --- SAFETY CHECK ---
export type SafetyStatus = 'AN_TOAN' | 'CAN_GIUP_DO' | 'KHONG_RO'

export interface SafetyCheck {
  id: number
  userId: number
  status: SafetyStatus
  latitude?: number
  longitude?: number
  message?: string
  checkTime: string
}
