import axiosInstance from '../config/axiosInstance';
import type { User } from '../types/users';

// Base API URL for user endpoints
const USER_API = '/api/users';

/**
 * Service for handling user operations with the MediTrack API
 */
export const userService = {
    /**
     * Get current user information
     * @returns Promise with user information
     */
    getCurrentUser: async () => {
        const response = await axiosInstance.get(`${USER_API}/me`);
        return response.data;
    },

    /**
     * Get all users with pagination
     * @param page Page number (0-based)
     * @param size Page size
     * @param filters Optional filters (role, search term, etc.)
     * @returns Promise with paginated user list
     */
    getUsers: async (page = 1, size = 10, filters = {}) => {
        const queryParams = new URLSearchParams({
            page_index: page.toString(),
            page_size: size.toString(),
            ...filters
        });

        const response = await axiosInstance.get(`${USER_API}?${queryParams}`);
        return response.data;
    },

    /**
     * Get a specific user by ID
     * @param id User ID
     * @returns Promise with user data
     */
    getUserById: async (id: number) => {
        const response = await axiosInstance.get(`${USER_API}/${id}`);
        return response.data;
    },

    /**
     * Create a new user (admin only)
     * @param userData User data to create
     * @returns Promise with created user data
     */
    createUser: async (userData: Partial<User>) => {
        const response = await axiosInstance.post(USER_API, userData);
        return response.data;
    },

    /**
     * Update an existing user
     * @param userData User data to update
     * @returns Promise with updated user data
     */
    updateUser: async (userData: Partial<User>) => {
        const response = await axiosInstance.put(`${USER_API}`, userData);
        return response.data;
    },

    /**
     * Delete a user by ID (admin only)
     * @param id User ID to delete
     * @returns Promise with response data
     */
    deleteUser: async (id: number) => {
        const response = await axiosInstance.delete(`${USER_API}/${id}`);
        return response.data;
    }
};
