import { create } from "zustand"
import { medicineService } from "../services/medicineService"
import type { Medicine } from "../types/medicines"

interface PaginatedMedicines {
    data: Medicine[]
    metaData: {
        totalCount: number
        pageSize: number
        currentPage: number
        totalPages: number
        hasNext: boolean
        hasPrevious: boolean
    }
}

interface MedicineState {
    medicines: Medicine[]
    isLoading: boolean
    error: string | null
    searchTerm: string
    currentPage: number
    totalPages: number
    pageSize: number
    totalElements: number
    selectedCategory: string | null
    selectedLocation: string | null
}

interface MedicineActions {
    fetchMedicines: () => Promise<void>
    addMedicine: (medicineData: Partial<Medicine>) => Promise<void>
    updateMedicine: (id: number, medicineData: Partial<Medicine>) => Promise<void>
    deleteMedicine: (id: number) => Promise<void>
    setSearchTerm: (term: string) => void
    setCurrentPage: (page: number) => void
    setPageSize: (size: number) => void
    setCategory: (category: string | null) => void
    setLocation: (location: string | null) => void
    clearError: () => void
    getFilteredMedicines: () => Medicine[]
}

type MedicineStore = MedicineState & MedicineActions

export const useMedicineStore = create<MedicineStore>((set, get) => ({
    // State
    medicines: [],
    isLoading: false,
    error: null,
    searchTerm: "",
    currentPage: 1,
    totalPages: 0,
    pageSize: 10,
    totalElements: 0,
    selectedCategory: null,
    selectedLocation: null,

    // Actions
    fetchMedicines: async () => {
        set({ isLoading: true, error: null })

        try {
            const { currentPage, pageSize, searchTerm, selectedCategory, selectedLocation } = get()

            const filters: Record<string, string> = {}
            if (searchTerm) {
                filters.search = searchTerm
            }
            if (selectedCategory) {
                filters.category = selectedCategory
            }
            if (selectedLocation) {
                filters.location = selectedLocation
            }

            const response = await medicineService.getMedicines(currentPage, pageSize, filters)
            const paginatedData = response.data as PaginatedMedicines

            set({
                medicines: paginatedData.data,
                totalPages: paginatedData.metaData.totalPages,
                totalElements: paginatedData.metaData.totalCount,
                isLoading: false
            })
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi tải danh sách thuốc",
            })
        }
    },

    addMedicine: async (medicineData: Partial<Medicine>) => {
        set({ isLoading: true, error: null })

        try {
            // The API expects an array of medicine objects
            await medicineService.createMedicine([{
                ...medicineData,
                isDeleted: false
            }])

            // Fetch the updated list after adding
            await get().fetchMedicines()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi thêm thuốc",
            })
            throw error
        }
    },

    updateMedicine: async (id: number, medicineData: Partial<Medicine>) => {
        set({ isLoading: true, error: null })

        try {
            await medicineService.updateMedicine({
                id,
                ...medicineData
            })

            // Fetch the updated list
            await get().fetchMedicines()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi cập nhật thuốc",
            })
            throw error
        }
    },

    deleteMedicine: async (id: number) => {
        set({ isLoading: true, error: null })

        try {
            await medicineService.deleteMedicine(id)

            // Fetch the updated list
            await get().fetchMedicines()
        } catch (error) {
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : "Lỗi khi xóa thuốc",
            })
            throw error
        }
    },

    getFilteredMedicines: () => {
        // This is now redundant since filtering is handled by the API
        // But we keep it for compatibility, it just returns the current list
        return get().medicines
    },

    setSearchTerm: (term: string) => {
        set({ searchTerm: term, currentPage: 1 }) // Reset to first page when searching
        get().fetchMedicines() // Fetch with new search term
    },

    setCurrentPage: (page: number) => {
        set({ currentPage: page })
        get().fetchMedicines() // Fetch for the new page
    },

    setPageSize: (size: number) => {
        set({ pageSize: size, currentPage: 1 }) // Reset to first page when changing page size
        get().fetchMedicines() // Fetch with new page size
    },

    setCategory: (category: string | null) => {
        set({ selectedCategory: category, currentPage: 1 }) // Reset to first page when changing category
        get().fetchMedicines() // Fetch with new category filter
    },

    setLocation: (location: string | null) => {
        set({ selectedLocation: location, currentPage: 1 }) // Reset to first page when changing location
        get().fetchMedicines() // Fetch with new location filter
    },

    clearError: () => {
        set({ error: null })
    },
}))
