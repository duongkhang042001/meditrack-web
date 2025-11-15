import axiosInstance from '../config/axiosInstance';

// Types should be moved to a separate /types/prescriptions.ts file
// Using inline types for now until a proper types file is created
export interface PrescriptionItem {
    medicineId: number;
    dosage: number;
}

export interface PrescriptionData {
    examId: number;
    patientId: number;
    doctorId: number;
    status: string;
    items: PrescriptionItem[];
}

// Base API URL for prescription endpoints
const PRESCRIPTION_API = '/api/prescriptions';

/**
 * Service for handling prescription operations with the MediTrack API
 */
export const prescriptionService = {
    /**
     * Create a new prescription
     * @param prescriptionData Prescription data to create
     * @returns Promise with created prescription data
     */
    createPrescription: async (prescriptionData: PrescriptionData) => {
        const response = await axiosInstance.post(PRESCRIPTION_API, prescriptionData);
        return response.data;
    },

    /**
     * Get a specific prescription by ID
     * @param id Prescription ID
     * @returns Promise with prescription data
     */
    getPrescriptionById: async (id: number) => {
        const response = await axiosInstance.get(`${PRESCRIPTION_API}/${id}`);
        return response.data;
    },

    /**
     * Get prescriptions for a specific examination
     * @param examId Examination ID
     * @returns Promise with examination's prescriptions
     */
    getPrescriptionsByExamId: async (examId: number) => {
        const response = await axiosInstance.get(`${PRESCRIPTION_API}/exam/${examId}`);
        return response.data;
    },

    /**
     * Update a prescription's status
     * @param id Prescription ID
     * @param status New status for the prescription
     * @returns Promise with updated prescription data
     */
    updatePrescriptionStatus: async (id: number, status: string) => {
        const response = await axiosInstance.put(`${PRESCRIPTION_API}/${id}/status`, { status });
        return response.data;
    },

    /**
     * Delete a prescription
     * @param id Prescription ID to delete
     * @returns Promise with response data
     */
    deletePrescription: async (id: number) => {
        const response = await axiosInstance.delete(`${PRESCRIPTION_API}/${id}`);
        return response.data;
    }
};
