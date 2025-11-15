export interface User {
    id: number
    email: string
    fullName: string
    unsignedFullName?: string
    dob?: string | null
    phoneNumber?: string | null
    address?: string | null
    gender?: number
    role: UserRoleEnum
    avatarUrl?: string | null
    createdAt?: string
    createdBy?: string
    modifiedAt?: string | null
    modifiedBy?: string | null
    isDeleted?: boolean
}

export type UserRoleEnum = 'ADMIN' | 'DOCTOR' | 'PHARMACIST' | 'STAFF' | 'USER';

export type UserGender = 0 | 1 | 2;

export const UserGender = {
    MALE: 0,
    FEMALE: 1,
    OTHER: 2
} as const;

export interface AuthResponse {
    status: number;
    data: {
        accessToken: string;
        refreshToken: string;
    };
    message: string;
}