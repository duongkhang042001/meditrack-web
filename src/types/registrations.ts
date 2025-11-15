export interface Registration {
    id: number
    queueNumber: number
    priority: number
    registrationDate: string
    reason: string | null
    patientId: number
    patientCode?: string
    patient?: {
        id: number
        code: string
        fullName: string
        dob: string
        phoneNumber: string | null
        address: string | null
        gender: number
    }
    patientName: string
    status: RegistrationStatus
    isResolved?: boolean
    doctorId?: number | null
    createdAt?: string
    createdBy?: string
    modifiedAt?: string | null
    modifiedBy?: string | null
    isDeleted?: boolean
}

export type RegistrationStatus =
    | "WAITING"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED";

export const RegistrationStatus = {
    WAITING: "WAITING",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED"
} as const;

export const RegistrationStatusLabels: Record<RegistrationStatus, string> = {
    "WAITING": "Đang đợi",
    "IN_PROGRESS": "Đang khám",
    "COMPLETED": "Đã hoàn thành",
    "CANCELLED": "Đã hủy"
}

export interface PaginatedRegistrationResponse {
    data: Registration[]
    metaData: {
        totalCount: number
        pageSize: number
        currentPage: number
        totalPages: number
        hasNext: boolean
        hasPrevious: boolean
    }
}

export interface CreateRegistrationNewPatient {
    fullName: string
    dob: string
    phoneNumber: string
    address: string | null
    gender: number
}

export interface CreateRegistrationExistingPatient {
    patientCode: string
}

export interface UpdateRegistrationPriority {
    id: number
    priority: number
}

export interface ResolveRegistrationQueue {
    registrationId: number
}