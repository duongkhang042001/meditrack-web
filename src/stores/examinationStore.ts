import { create } from "zustand"
import { examinationService } from "../services/examinationService"
import type { Examination, ExaminationFilter } from "../types/examinations"

interface PaginatedExaminations {
    data: Examination[]
    metaData: {
        totalCount: number
        pageSize: number
        currentPage: number
        totalPages: number
        hasNext: boolean
        hasPrevious: boolean
    }
}

interface ExaminationState {
    examinations: Examination[]
    isLoading: boolean
    error: string | null
    searchTerm: string
    currentPage: number
    totalPages: number
    pageSize: number
    totalElements: number
    selectedFilters: ExaminationFilter
}

interface ExaminationActions {
    fetchExaminations: () => Promise<void>
    fetchExaminationById: (id: number) => Promise<Examination>
    fetchExaminationsByPatientId: (patientId: number) => Promise<void>
    fetchExaminationsByDoctorId: (doctorId: number) => Promise<void>
    addExamination: (examinationData: Partial<Examination>) => Promise<void>
    updateExamination: (id: number, examinationData: Partial<Examination>) => Promise<void>
    prescribeExamination: (prescriptionData: {
        examinationId: number,
        reExamDate?: string,
        diagnosis: string,
        notes: string,
        prescriptionCount: number,
        prescriptionItems: Array<{
            medicineId: number,
            dosage: number
        }>
    }) => Promise<void>
    deleteExamination: (id: number) => Promise<void>
    completeExamination: (id: number) => Promise<void>
    exportPrescription: (id: number) => Promise<Blob>
    setSearchTerm: (term: string) => void
    setCurrentPage: (page: number) => void
    setPageSize: (size: number) => void
    setFilter: (filterName: keyof ExaminationFilter, value: string | number | undefined) => void
    clearFilters: () => void
    clearError: () => void
}

type ExaminationStore = ExaminationState & ExaminationActions

export const useExaminationStore = create<ExaminationStore>((set, get) => ({
    // State
    examinations: [],
    isLoading: false,
    error: null,
    searchTerm: "",
    currentPage: 1,
    totalPages: 0,
    pageSize: 10,
    totalElements: 0,
    selectedFilters: {},

    // Actions
    fetchExaminations: async () => {
        set({ isLoading: true, error: null })

        try {
            const { currentPage, pageSize, searchTerm, selectedFilters } = get()

            const filters: ExaminationFilter = { ...selectedFilters }
            if (searchTerm) {
                filters.search = searchTerm
            }

            const response = await examinationService.getExaminations(currentPage, pageSize, filters)
            const paginatedData = response.data as unknown as PaginatedExaminations

            set({
                examinations: paginatedData.data,
                totalPages: paginatedData.metaData.totalPages,
                totalElements: paginatedData.metaData.totalCount,
                isLoading: false
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách khám bệnh",
            })
        }
    },

    fetchExaminationById: async (id: number) => {
        set({ isLoading: true, error: null })

        try {
            const response = await examinationService.getExaminationById(id)
            set({ isLoading: false })
            return response.data
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải thông tin phiếu khám",
            })
            throw error
        }
    },

    fetchExaminationsByPatientId: async (patientId: number) => {
        set({ isLoading: true, error: null })

        try {
            const response = await examinationService.getExaminationsByPatientId(patientId)
            set({
                examinations: response.data,
                isLoading: false
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách khám bệnh của bệnh nhân",
            })
        }
    },

    fetchExaminationsByDoctorId: async (doctorId: number) => {
        set({ isLoading: true, error: null })

        try {
            const response = await examinationService.getExaminationsByDoctorId(doctorId)
            set({
                examinations: response.data,
                isLoading: false
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách khám bệnh của bác sĩ",
            })
        }
    },

    addExamination: async (examinationData: Partial<Examination>) => {
        set({ isLoading: true, error: null })

        try {
            await examinationService.createExamination(examinationData)
            await get().fetchExaminations()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi thêm thông tin khám bệnh",
            })
            throw error
        }
    },

    updateExamination: async (id: number, examinationData: Partial<Examination>) => {
        set({ isLoading: true, error: null })

        try {
            await examinationService.updateExamination({ ...examinationData, id })
            await get().fetchExaminations()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi cập nhật thông tin khám bệnh",
            })
            throw error
        }
    },

    prescribeExamination: async (prescriptionData: {
        examinationId: number,
        reExamDate?: string,
        diagnosis: string,
        notes: string,
        prescriptionCount: number,
        prescriptionItems: Array<{
            medicineId: number,
            dosage: number
        }>
    }) => {
        set({ isLoading: true, error: null })

        try {
            await examinationService.prescribeExamination(prescriptionData)
            await get().fetchExaminations()
            set({ isLoading: false })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi cập nhật đơn thuốc",
            })
            throw error
        }
    },

    deleteExamination: async (id: number) => {
        set({ isLoading: true, error: null })

        try {
            await examinationService.deleteExamination(id)
            await get().fetchExaminations()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi xóa thông tin khám bệnh",
            })
            throw error
        }
    },

    completeExamination: async (id: number) => {
        set({ isLoading: true, error: null })

        try {
            await examinationService.completeExamination(id)
            await get().fetchExaminations()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi hoàn thành khám bệnh",
            })
            throw error
        }
    },

    exportPrescription: async (id: number) => {
        set({ isLoading: true, error: null })

        try {
            const response = await examinationService.exportPrescription(id)
            set({ isLoading: false })
            return response
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi xuất đơn thuốc",
            })
            throw error
        }
    },

    setSearchTerm: (term: string) => {
        set({ searchTerm: term, currentPage: 1 }) // Reset to first page on new search
    },

    setCurrentPage: (page: number) => {
        set({ currentPage: page })
    },

    setPageSize: (size: number) => {
        set({ pageSize: size, currentPage: 1 }) // Reset to first page when changing page size
    },

    setFilter: (filterName: keyof ExaminationFilter, value: string | number | undefined) => {
        set(state => ({
            selectedFilters: {
                ...state.selectedFilters,
                [filterName]: value
            },
            currentPage: 1 // Reset to first page when changing filters
        }))
    },

    clearFilters: () => {
        set({ selectedFilters: {}, currentPage: 1 })
    },

    clearError: () => {
        set({ error: null })
    }
}))
