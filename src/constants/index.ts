export const ROLES = {
  ADMIN: "ADMIN",
  STAFF: "STAFF",
  DOCTOR: "DOCTOR",
  PHARMACIST: "PHARMACIST",
  USER: "USER",
}

export const ROLE_LABELS = {
  ADMIN: "Quản trị viên",
  STAFF: "Nhân viên",
  DOCTOR: "Bác sĩ",
  PHARMACIST: "Dược sĩ",
  USER: "Người dùng",
}

export const EXAM_STATUSES = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  CANCELED: "CANCELED",
}

export const EXAM_STATUS_LABELS = {
  PENDING: "Đang chờ",
  PROCESSING: "Đang khám",
  COMPLETED: "Đã hoàn thành",
  CANCELED: "Đã hủy",
}

export const PRESCRIPTION_STATUSES = {
  WAITING_DISPENSE: "WAITING_DISPENSE",
  COMPLETED: "COMPLETED",
  CANCELED: "CANCELED",
}

export const PRESCRIPTION_STATUS_LABELS = {
  WAITING_DISPENSE: "Đang chờ phát",
  COMPLETED: "Đã hoàn thành",
  CANCELED: "Đã hủy",
}

export const USER_STATUSES = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
}

export const USER_STATUS_LABELS = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Không hoạt động",
}

export const DOSAGE_UNIT = {
  GRAM: "g",
}

export const MEDICINE_CATEGORIES = {
  NAM: "Nam",
  BAC: "Bắc",
}

export const MEDICINE_CATEGORY_OPTIONS = [
  { value: "Nam", label: "Thuốc Nam" },
  { value: "Bắc", label: "Thuốc Bắc" },
]

export const GENDER_LABELS = {
  0: "Nam",
  1: "Nữ",
  2: "Khác",
} 
