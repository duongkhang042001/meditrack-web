import { create } from "zustand"
import { userService } from "../services/userService"
import type { User } from "../types/users"

interface PaginatedUsers {
  data: User[]
  metaData: {
    totalCount: number
    pageSize: number
    currentPage: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
  }
}

interface UserState {
  users: User[]
  isLoading: boolean
  error: string | null
  searchTerm: string
  currentPage: number
  totalPages: number
  pageSize: number
  totalElements: number
}

interface UserActions {
  fetchUsers: () => Promise<void>
  addUser: (userData: Partial<User>) => Promise<void>
  updateUser: (id: number, userData: Partial<User>) => Promise<void>
  deleteUser: (id: number) => Promise<void>
  setSearchTerm: (term: string) => void
  setCurrentPage: (page: number) => void
  setPageSize: (size: number) => void
  clearError: () => void
  getFilteredUsers: () => User[]
}

type UserStore = UserState & UserActions

export const useUserStore = create<UserStore>((set, get) => ({
  // State
  users: [],
  isLoading: false,
  error: null,
  searchTerm: "",
  currentPage: 1, // API is 0-based for pages
  totalPages: 0,
  pageSize: 10,
  totalElements: 0,

  // Actions
  fetchUsers: async () => {
    set({ isLoading: true, error: null })

    try {
      const { currentPage, pageSize, searchTerm } = get()

      const filters: Record<string, string> = {}
      if (searchTerm) {
        filters.search = searchTerm
      }

      const response = await userService.getUsers(currentPage, pageSize, filters)
      const paginatedData = response.data as PaginatedUsers

      set({
        users: paginatedData.data,
        totalPages: paginatedData.metaData.totalPages,
        totalElements: paginatedData.metaData.totalCount,
        isLoading: false
      })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi tải danh sách người dùng",
      })
    }
  },

  addUser: async (userData: Partial<User>) => {
    set({ isLoading: true, error: null })

    try {
      await userService.createUser({
        ...userData,
        isDeleted: false,
        gender: Number(userData.gender),
        dob: userData.dob ? new Date(userData.dob).toISOString() : undefined,
      })

      // Fetch the updated list after adding
      await get().fetchUsers()
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi thêm người dùng",
      })
      throw error
    }
  },

  updateUser: async (id: number, userData: Partial<User>) => {
    set({ isLoading: true, error: null })

    try {
      await userService.updateUser({
        id,
        ...userData,
        gender: Number(userData.gender),
        dob: userData.dob ? new Date(userData.dob).toISOString() : undefined,
      })

      // Fetch the updated list
      await get().fetchUsers()
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi cập nhật người dùng",
      })
      throw error
    }
  },

  deleteUser: async (id: number) => {
    set({ isLoading: true, error: null })

    try {
      await userService.deleteUser(id)

      // Fetch the updated list
      await get().fetchUsers()
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Lỗi khi xóa người dùng",
      })
      throw error
    }
  },

  getFilteredUsers: () => {
    // This is now redundant since filtering is handled by the API
    // But we keep it for compatibility, it just returns the current list
    return get().users
  },

  setSearchTerm: (term: string) => {
    set({ searchTerm: term, currentPage: 1 }) // Reset to first page when searching
    get().fetchUsers() // Fetch with new search term
  },

  setCurrentPage: (page: number) => {
    set({ currentPage: page })
    get().fetchUsers() // Fetch for the new page
  },

  setPageSize: (size: number) => {
    set({ pageSize: size, currentPage: 1 }) // Reset to first page when changing page size
    get().fetchUsers() // Fetch with new page size
  },

  clearError: () => {
    set({ error: null })
  },
}))
