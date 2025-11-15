import axiosInstance from '../config/axiosInstance';
import type { Examination, ExaminationFilter, PaginatedExaminationResponse } from '../types/examinations';

// Base API URL for examination endpoints
const EXAMINATION_API = '/api/examinations';

/**
 * Service for handling examination operations with the MediTrack API
 */
export const examinationService = {
    /**
     * Get all examinations with pagination
     * @param page Page number (1-based)
     * @param size Page size
     * @param filters Optional filters (search term, patient ID, doctor ID, status, etc.)
     * @returns Promise with paginated examination list
     */
    getExaminations: async (page = 1, size = 10, filters: ExaminationFilter = {}) => {
        const stringifiedFilters: Record<string, string> = {};

        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                stringifiedFilters[key] = value.toString();
            }
        });

        const queryParams = new URLSearchParams({
            page_index: page.toString(),
            page_size: size.toString(),
            ...stringifiedFilters
        });

        const response = await axiosInstance.get(`${EXAMINATION_API}?${queryParams}`);
        return response.data as PaginatedExaminationResponse;
    },

    /**
     * Get a specific examination by ID
     * @param id Examination ID
     * @returns Promise with examination data
     */
    getExaminationById: async (id: number) => {
        const response = await axiosInstance.get(`${EXAMINATION_API}/${id}`);
        return response.data;
    },

    /**
     * Get examinations for a specific patient
     * @param patientId Patient ID
     * @returns Promise with patient's examinations
     */
    getExaminationsByPatientId: async (patientId: number) => {
        const response = await axiosInstance.get(`${EXAMINATION_API}/patient/${patientId}`);
        return response.data;
    },

    /**
     * Get examinations for a specific doctor
     * @param doctorId Doctor ID
     * @returns Promise with doctor's examinations
     */
    getExaminationsByDoctorId: async (doctorId: number) => {
        const response = await axiosInstance.get(`${EXAMINATION_API}/doctor/${doctorId}`);
        return response.data;
    },

    /**
     * Create a new examination
     * @param examinationData Examination data to create
     * @returns Promise with created examination data
     */
    createExamination: async (examinationData: Partial<Examination>) => {
        const response = await axiosInstance.post(EXAMINATION_API, examinationData);
        return response.data;
    },

    /**
     * Update an existing examination
     * @param examinationData Examination data to update
     * @returns Promise with updated examination data
     */
    updateExamination: async (examinationData: Partial<Examination>) => {
        const response = await axiosInstance.put(`${EXAMINATION_API}`, examinationData);
        return response.data;
    },

    /**
     * Delete an examination by ID
     * @param id Examination ID to delete
     * @returns Promise with response data
     */
    deleteExamination: async (id: number) => {
        const response = await axiosInstance.delete(`${EXAMINATION_API}/${id}`);
        return response.data;
    },

    /**
     * Complete an examination (mark as done)
     * @param id Examination ID
     * @returns Promise with response data
     */
    completeExamination: async (id: number) => {
        const response = await axiosInstance.put(`${EXAMINATION_API}/${id}/dispense`);
        return response.data;
    },

    /**
     * Export prescription document for an examination
     * @param id Examination ID
     * @returns Promise with file blob
     */
    exportPrescription: async (id: number) => {
        const response = await axiosInstance.get(`${EXAMINATION_API}/${id}/export-prescription`, {
            responseType: 'blob'
        });
        return response.data;
    },

    /**
     * Update examination with prescription data
     * @param prescriptionData Data containing examination details and prescription items
     * @returns Promise with response data
     */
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
        const response = await axiosInstance.put(`${EXAMINATION_API}/prescribe`, prescriptionData);
        return response.data;
    }
};
