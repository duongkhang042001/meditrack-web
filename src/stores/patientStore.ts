import { create } from "zustand"
import { patientService } from "../services/patientService"
import type { Patient } from "../types/patients"

interface PaginatedPatients {
  data: Patient[]
  metaData: {
    totalCount: number
    pageSize: number
    currentPage: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
  }
}

interface PatientState {
  patients: Patient[]
  isLoading: boolean
  error: string | null
  searchTerm: string
  currentPage: number
  totalPages: number
  pageSize: number
  totalElements: number
}

interface PatientActions {
  fetchPatients: () => Promise<void>
  addPatient: (patientData: Partial<Patient>) => Promise<void>
  updatePatient: (id: number, patientData: Partial<Patient>) => Promise<void>
  deletePatient: (id: number) => Promise<void>
  setSearchTerm: (term: string) => void
  setCurrentPage: (page: number) => void
  setPageSize: (size: number) => void
  clearError: () => void
  getFilteredPatients: () => Patient[]
}

type PatientStore = PatientState & PatientActions

export const usePatientStore = create<PatientStore>((set, get) => ({
  // State
  patients: [],
  isLoading: false,
  error: null,
  searchTerm: "",
  currentPage: 1,
  totalPages: 0,
  pageSize: 10,
  totalElements: 0,

  // Actions
  fetchPatients: async () => {
    set({ isLoading: true, error: null })

    try {
      const { currentPage, pageSize, searchTerm } = get()

      const filters: Record<string, string> = {}
      if (searchTerm) {
        filters.search = searchTerm
      }

      const response = await patientService.getPatients(currentPage, pageSize, filters)
      const paginatedData = response.data as PaginatedPatients

      set({
        patients: paginatedData.data,
        totalPages: paginatedData.metaData.totalPages,
        totalElements: paginatedData.metaData.totalCount,
        isLoading: false
      })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi tải danh sách bệnh nhân",
      })
    }
  },

  addPatient: async (patientData: Partial<Patient>) => {
    set({ isLoading: true, error: null })

    try {
      // The API expects an array of patient objects
      await patientService.createPatient([{
        ...patientData,
        isDeleted: false,
        gender: Number(patientData.gender),
        dob: patientData.dob ? new Date(patientData.dob).toISOString() : new Date().toISOString(),
      }])

      // Fetch the updated list after adding
      await get().fetchPatients()
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi thêm bệnh nhân",
      })
      throw error
    }
  },

  updatePatient: async (id: number, patientData: Partial<Patient>) => {
    set({ isLoading: true, error: null })

    try {
      await patientService.updatePatient({
        id,
        ...patientData,
        gender: Number(patientData.gender),
        dob: patientData.dob ? new Date(patientData.dob).toISOString() : undefined,
      })

      // Fetch the updated list
      await get().fetchPatients()
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi cập nhật bệnh nhân",
      })
      throw error
    }
  },

  deletePatient: async (id: number) => {
    set({ isLoading: true, error: null })

    try {
      await patientService.deletePatient(id)

      // Fetch the updated list
      await get().fetchPatients()
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi xóa bệnh nhân",
      })
      throw error
    }
  },

  getFilteredPatients: () => {
    // This is now redundant since filtering is handled by the API
    // But we keep it for compatibility, it just returns the current list
    return get().patients
  },

  setSearchTerm: (term: string) => {
    set({ searchTerm: term, currentPage: 1 }) // Reset to first page when searching
    get().fetchPatients() // Fetch with new search term
  },

  setCurrentPage: (page: number) => {
    set({ currentPage: page })
    get().fetchPatients() // Fetch for the new page
  },

  setPageSize: (size: number) => {
    set({ pageSize: size, currentPage: 1 }) // Reset to first page when changing page size
    get().fetchPatients() // Fetch with new page size
  },

  clearError: () => {
    set({ error: null })
  },
}))
