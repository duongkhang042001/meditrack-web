import axiosInstance from '../config/axiosInstance';
import type { Medicine } from '../types/medicines';

// Base API URL for medicine endpoints
const MEDICINE_API = '/api/medicines';

/**
 * Service for handling medicine operations with the MediTrack API
 */
export const medicineService = {
    /**
     * Get all medicines with pagination
     * @param page Page number (1-based)
     * @param size Page size
     * @param filters Optional filters (category, location, search term, etc.)
     * @returns Promise with paginated medicine list
     */
    getMedicines: async (page = 1, size = 10, filters = {}) => {
        const queryParams = new URLSearchParams({
            page_index: page.toString(),
            page_size: size.toString(),
            sort_by: "date",
            dir: "desc",
            ...filters
        });

        const response = await axiosInstance.get(`${MEDICINE_API}?${queryParams}`);
        return response.data;
    },

    /**
     * Get a specific medicine by ID
     * @param id Medicine ID
     * @returns Promise with medicine data
     */
    getMedicineById: async (id: number) => {
        const response = await axiosInstance.get(`${MEDICINE_API}/${id}`);
        return response.data;
    },

    /**
     * Create a new medicine (admin only)
     * @param medicineData Medicine data to create
     * @returns Promise with created medicine data
     */
    createMedicine: async (medicineData: Partial<Medicine>[]) => {
        const response = await axiosInstance.post(MEDICINE_API, medicineData);
        return response.data;
    },

    /**
     * Update an existing medicine (admin only)
     * @param medicineData Medicine data to update
     * @returns Promise with updated medicine data
     */
    updateMedicine: async (medicineData: Partial<Medicine>) => {
        const response = await axiosInstance.put(`${MEDICINE_API}`, medicineData);
        return response.data;
    },

    /**
     * Delete a medicine by ID (admin only)
     * @param id Medicine ID to delete
     * @returns Promise with response data
     */
    deleteMedicine: async (id: number) => {
        const response = await axiosInstance.delete(`${MEDICINE_API}/${id}`);
        return response.data;
    }
};
