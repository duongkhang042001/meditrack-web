
import type { Prescription } from './prescription';

export interface Examination {
    id: number;
    patientId: number;
    patientName: string;
    patientCode: string;
    examDate: string;
    doctorId: number;
    doctorName: string;
    diagnosis?: string;
    reExamDate?: string;
    prescriptionCount?: number;
    notes?: string;
    status: string;
    hasPrescription: boolean;
    prescription?: Prescription;
    createdAt?: string;
    createdBy?: string;
    modifiedAt?: string | null;
    modifiedBy?: string | null;
    isDeleted?: boolean;
}

export const ExaminationStatus = {
    PENDING: "PENDING",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED"
} as const;

export type ExaminationStatus = typeof ExaminationStatus[keyof typeof ExaminationStatus];

export const ExaminationStatusLabels = {
    [ExaminationStatus.PENDING]: "Chờ khám",
    [ExaminationStatus.IN_PROGRESS]: "Đang khám",
    [ExaminationStatus.COMPLETED]: "Hoàn thành",
    [ExaminationStatus.CANCELLED]: "Đã hủy"
};

export interface PaginatedExaminationResponse {
    data: {
        data: Examination[];
        metaData: {
            totalCount: number;
            pageSize: number;
            currentPage: number;
            totalPages: number;
            hasNext: boolean;
            hasPrevious: boolean;
        };
    };
}

export interface ExaminationFilter {
    patientId?: number;
    doctorId?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    field?: string;
}

export type ExaminationCreateParams = Omit<
    Examination,
    'id' | 'createdAt' | 'createdBy' | 'modifiedAt' | 'modifiedBy' | 'isDeleted'
>;

export type ExaminationUpdateParams = Partial<ExaminationCreateParams> & { id: number };
