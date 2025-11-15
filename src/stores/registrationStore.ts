import { create } from "zustand"
import { registrationService } from "../services/registrationService"
import type { Registration, CreateRegistrationNewPatient, CreateRegistrationExistingPatient, UpdateRegistrationPriority, ResolveRegistrationQueue } from "../types/registrations"

interface PaginatedRegistrations {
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

interface RegistrationState {
    registrations: Registration[]
    isLoading: boolean
    error: string | null
    searchTerm: string
    currentPage: number
    totalPages: number
    pageSize: number
    totalElements: number
    selectedDate: string | null
}

interface RegistrationActions {
    fetchRegistrations: () => Promise<void>
    fetchRegistrationsByDate: (date: string) => Promise<void>
    fetchRegistrationsByPatient: (patientId: number) => Promise<void>
    registerNewPatient: (registrationData: CreateRegistrationNewPatient) => Promise<void>
    registerExistingPatient: (registrationData: CreateRegistrationExistingPatient) => Promise<void>
    updatePriority: (registrationId: number, priority: number) => Promise<void>
    resolveQueue: (registrationId: number) => Promise<void>
    deleteRegistration: (id: number) => Promise<void>
    setSearchTerm: (term: string) => void
    setCurrentPage: (page: number) => void
    setPageSize: (size: number) => void
    setSelectedDate: (date: string | null) => void
    clearError: () => void
    getFilteredRegistrations: () => Registration[]
}

type RegistrationStore = RegistrationState & RegistrationActions

export const useRegistrationStore = create<RegistrationStore>((set, get) => ({
    // State
    registrations: [],
    isLoading: false,
    error: null,
    searchTerm: "",
    currentPage: 1,
    totalPages: 0,
    pageSize: 10,
    totalElements: 0,
    selectedDate: null,

    // Actions
    fetchRegistrations: async () => {
        set({ isLoading: true, error: null })

        try {
            const { currentPage, pageSize, searchTerm, selectedDate } = get()

            const filters: Record<string, string> = {}
            if (searchTerm) {
                filters.search = searchTerm
            }
            if (selectedDate) {
                filters.registrationDate = selectedDate
            }

            const response = await registrationService.getRegistrations(currentPage, pageSize, filters)
            const paginatedData = response.data as PaginatedRegistrations

            set({
                registrations: paginatedData.data,
                totalPages: paginatedData.metaData.totalPages,
                totalElements: paginatedData.metaData.totalCount,
                isLoading: false
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách đăng ký",
            })
        }
    },

    fetchRegistrationsByDate: async (date: string) => {
        set({ isLoading: true, error: null })

        try {
            const response = await registrationService.getRegistrationsByDate(date)

            set({
                registrations: response.data,
                isLoading: false,
                selectedDate: date
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách đăng ký theo ngày",
            })
        }
    },

    fetchRegistrationsByPatient: async (patientId: number) => {
        set({ isLoading: true, error: null })

        try {
            const response = await registrationService.getRegistrationsByPatientId(patientId)

            set({
                registrations: response.data,
                isLoading: false
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách đăng ký của bệnh nhân",
            })
        }
    },

    registerNewPatient: async (registrationData: CreateRegistrationNewPatient) => {
        set({ isLoading: true, error: null })

        try {
            await registrationService.registerNewPatient({
                ...registrationData
            })

            // Fetch the updated list after adding
            if (get().selectedDate) {
                await get().fetchRegistrationsByDate(get().selectedDate!)
            } else {
                await get().fetchRegistrations()
            }
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi đăng ký bệnh nhân mới",
            })
            throw error
        }
    },

    registerExistingPatient: async (registrationData: CreateRegistrationExistingPatient) => {
        set({ isLoading: true, error: null })

        try {
            await registrationService.registerExistingPatient(registrationData)

            if (get().selectedDate) {
                await get().fetchRegistrationsByDate(get().selectedDate!)
            } else {
                await get().fetchRegistrations()
            }
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi đăng ký bệnh nhân đã có",
            })
            throw error
        }
    },

    updatePriority: async (registrationId: number, priority: number) => {
        set({ isLoading: true, error: null })

        try {
            const updateData: UpdateRegistrationPriority = {
                id: registrationId,
                priority
            }

            await registrationService.updatePriority(updateData)

            // Fetch the updated list
            if (get().selectedDate) {
                await get().fetchRegistrationsByDate(get().selectedDate!)
            } else {
                await get().fetchRegistrations()
            }
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi cập nhật ưu tiên đăng ký",
            })
            throw error
        }
    },

    resolveQueue: async (registrationId: number) => {
        set({ isLoading: true, error: null })

        try {
            const resolveData: ResolveRegistrationQueue = {
                registrationId
            }

            await registrationService.resolveQueue(resolveData)

            // Fetch the updated list
            if (get().selectedDate) {
                await get().fetchRegistrationsByDate(get().selectedDate!)
            } else {
                await get().fetchRegistrations()
            }
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi xử lý hàng đợi đăng ký",
            })
            throw error
        }
    },

    deleteRegistration: async (id: number) => {
        set({ isLoading: true, error: null })

        try {
            await registrationService.deleteRegistration(id)

            // Fetch the updated list
            if (get().selectedDate) {
                await get().fetchRegistrationsByDate(get().selectedDate!)
            } else {
                await get().fetchRegistrations()
            }
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi xóa đăng ký",
            })
            throw error
        }
    },

    getFilteredRegistrations: () => {
        // This is now redundant since filtering is handled by the API
        // But we keep it for compatibility, it just returns the current list
        return get().registrations
    },

    setSearchTerm: (term: string) => {
        set({ searchTerm: term, currentPage: 1 }) // Reset to first page when searching
        // Don't automatically fetch to avoid potential infinite loops
    },

    setCurrentPage: (page: number) => {
        set({ currentPage: page })
        get().fetchRegistrations() // Fetch for the new page
    },

    setPageSize: (size: number) => {
        set({ pageSize: size, currentPage: 1 }) // Reset to first page when changing page size
        get().fetchRegistrations() // Fetch with new page size
    },

    setSelectedDate: (date: string | null) => {
        set({ selectedDate: date, currentPage: 1 }) // Reset to first page when changing date
        if (date) {
            get().fetchRegistrationsByDate(date)
        } else {
            get().fetchRegistrations()
        }
    },

    clearError: () => {
        set({ error: null })
    },
}))