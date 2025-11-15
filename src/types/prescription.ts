// Types for prescription module

export interface PrescriptionItem {
    id?: number;
    prescriptionId?: number;
    medicineId: number;
    medicineName: string;
    dosage: string;
    quantity: number;
    instructions: string;
    duration?: string;
    createdAt?: string;
    createdBy?: string;
    modifiedAt?: string | null;
    modifiedBy?: string | null;
    isDeleted?: boolean;
}

export interface Prescription {
    id: number;
    examId: number;
    patientId: number;
    patientName: string;
    doctorId: number;
    doctorName: string;
    status: PrescriptionStatus;
    dispensedBy: number | null;
    dispenserName: string | null;
    dispenseDate: string | null;
    items: PrescriptionItem[];
    createdAt: string;
    createdBy: string;
    modifiedAt?: string | null;
    modifiedBy?: string | null;
    isDeleted?: boolean;
}

export const PrescriptionStatus = {
    PENDING: "PENDING",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED",
    CANCELLED: "CANCELLED"
} as const;

export type PrescriptionStatus = typeof PrescriptionStatus[keyof typeof PrescriptionStatus];

export const PrescriptionStatusLabels = {
    [PrescriptionStatus.PENDING]: "Chờ xử lý",
    [PrescriptionStatus.IN_PROGRESS]: "Đang chuẩn bị",
    [PrescriptionStatus.COMPLETED]: "Hoàn thành",
    [PrescriptionStatus.CANCELLED]: "Đã hủy"
};