import axiosInstance from '../config/axiosInstance';
import type { Patient } from '../types/patients';

// Base API URL for patient endpoints
const PATIENT_API = '/api/patients';

/**
 * Service for handling patient operations with the MediTrack API
 */
export const patientService = {
    /**
     * Get all patients with pagination
     * @param page Page number (1-based)
     * @param size Page size
     * @param filters Optional filters (search term, etc.)
     * @returns Promise with paginated patient list
     */
    getPatients: async (page = 1, size = 10, filters = {}) => {
        const queryParams = new URLSearchParams({
            page_index: page.toString(),
            page_size: size.toString(),
            sort_by: "date",
            dir: "desc",
            ...filters
        });

        const response = await axiosInstance.get(`${PATIENT_API}?${queryParams}`);
        return response.data;
    },

    /**
     * Get a specific patient by ID
     * @param id Patient ID
     * @returns Promise with patient data
     */
    getPatientById: async (id: number) => {
        const response = await axiosInstance.get(`${PATIENT_API}/${id}`);
        return response.data;
    },

    /**
     * Create a new patient
     * @param patientData Patient data to create
     * @returns Promise with created patient data
     */
    createPatient: async (patientData: Partial<Patient>[]) => {
        const response = await axiosInstance.post(PATIENT_API, patientData);
        return response.data;
    },

    /**
     * Update an existing patient
     * @param patientData Patient data to update
     * @returns Promise with updated patient data
     */
    updatePatient: async (patientData: Partial<Patient>) => {
        const response = await axiosInstance.put(`${PATIENT_API}`, patientData);
        return response.data;
    },

    /**
     * Delete a patient by ID
     * @param id Patient ID to delete
     * @returns Promise with response data
     */
    deletePatient: async (id: number) => {
        const response = await axiosInstance.delete(`${PATIENT_API}/${id}`);
        return response.data;
    }
};
