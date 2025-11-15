export interface Patient {
    id: number
    code: string
    fullName: string
    unsignedFullName?: string
    email?: string | null
    dob: string
    phoneNumber: string | null
    address: string | null
    gender?: number
    userId?: number | null
    createdAt?: string
    createdBy?: string
    modifiedAt?: string | null
    modifiedBy?: string | null
    isDeleted?: boolean
}

export type PatientGender = 0 | 1 | 2;

export const PatientGender = {
    MALE: 0,
    FEMALE: 1,
    OTHER: 2
} as const;

export interface PaginatedPatientResponse {
    content: Patient[]
    totalElements: number
    totalPages: number
    size: number
    number: number
    first: boolean
    last: boolean
}

export type PatientCreateParams = Omit<Patient,
    'id' | 'patientCode' | 'createdAt' | 'createdBy' | 'modifiedAt' | 'modifiedBy' | 'isDeleted'
>

export type PatientUpdateParams = Partial<PatientCreateParams>