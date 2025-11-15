import { create } from "zustand"
import { prescriptionService, type PrescriptionData } from "../services/prescriptionService"

interface PrescriptionState {
    isLoading: boolean
    error: string | null
}

interface PrescriptionActions {
    createPrescription: (prescriptionData: PrescriptionData) => Promise<void>
    getPrescriptionsByExamId: (examId: number) => Promise<any>
    clearError: () => void
}

type PrescriptionStore = PrescriptionState & PrescriptionActions

export const usePrescriptionStore = create<PrescriptionStore>((set, get) => ({
    // State
    isLoading: false,
    error: null,

    // Actions
    createPrescription: async (prescriptionData: PrescriptionData) => {
        set({ isLoading: true, error: null })

        try {
            await prescriptionService.createPrescription(prescriptionData)
            set({ isLoading: false })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tạo đơn thuốc",
            })
            throw error
        }
    },

    getPrescriptionsByExamId: async (examId: number) => {
        set({ isLoading: true, error: null })

        try {
            const response = await prescriptionService.getPrescriptionsByExamId(examId)
            set({ isLoading: false })
            return response.data
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải đơn thuốc",
            })
            throw error
        }
    },

    clearError: () => {
        set({ error: null })
    }
}))
