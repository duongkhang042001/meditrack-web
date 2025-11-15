export interface Medicine {
    id: number
    code: string
    name: string
    unsignedName?: string
    category: string
    location: string
    description?: string | null
    imageUrl?: string | null
    createdAt?: string
    createdBy?: string
    modifiedAt?: string | null
    modifiedBy?: string | null
    isDeleted?: boolean
}

export type MedicineCategory = "THUOC_NAM" | "THUOC_BAC";

export const MedicineCategory = {
    THUOC_NAM: "THUOC_NAM" as MedicineCategory,
    THUOC_BAC: "THUOC_BAC" as MedicineCategory
};

export const MedicineCategoryLabels: Record<MedicineCategory, string> = {
    "THUOC_NAM": "Thuốc Nam",
    "THUOC_BAC": "Thuốc Bắc"
};

export type Location = "CABINET_A" | "CABINET_B" | "CABINET_C" | "CABINET_D";

export const Location = {
    CABINET_A: "CABINET_A" as Location,
    CABINET_B: "CABINET_B" as Location,
    CABINET_C: "CABINET_C" as Location,
    CABINET_D: "CABINET_D" as Location,
};

export const LocationLabels: Record<Location, string> = {
    "CABINET_A": "Tủ A",
    "CABINET_B": "Tủ B",
    "CABINET_C": "Tủ C",
    "CABINET_D": "Tủ D",
};

export interface PaginatedMedicineResponse {
    content: Medicine[]
    totalElements: number
    totalPages: number
    size: number
    number: number
    first: boolean
    last: boolean
}

export type MedicineCreateParams = Omit<Medicine,
    'id' | 'unsignedName' | 'createdAt' | 'createdBy' | 'modifiedAt' | 'modifiedBy' | 'isDeleted'
>

export type MedicineUpdateParams = Partial<MedicineCreateParams> & { id: number }

export interface MedicineDosage {
    id?: number
    medicineId: number
    medicineName?: string
    medicineDosageUnit?: string
    quantity: number
    instructions?: string | null
}