import axiosInstance from '../config/axiosInstance';
import type {
    Registration,
    CreateRegistrationNewPatient,
    CreateRegistrationExistingPatient,
    UpdateRegistrationPriority,
    ResolveRegistrationQueue
} from '../types/registrations';

// Base API URL for registration endpoints
const REGISTRATION_API = '/api/registrations';

/**
 * Service for handling registration operations with the MediTrack API
 */
export const registrationService = {
    /**
     * Get all registrations with pagination
     * @param page Page number (1-based)
     * @param size Page size
     * @param filters Optional filters (search term, date, etc.)
     * @returns Promise with paginated registration list
     */
    getRegistrations: async (page = 1, size = 10, filters = {}) => {
        const queryParams = new URLSearchParams({
            page_index: page.toString(),
            page_size: size.toString(),
            sort_by: "date",
            dir: "desc",
            ...filters
        });

        const response = await axiosInstance.get(`${REGISTRATION_API}?${queryParams}`);
        return response.data;
    },

    /**
     * Get a specific registration by ID
     * @param id Registration ID
     * @returns Promise with registration data
     */
    getRegistrationById: async (id: number) => {
        const response = await axiosInstance.get(`${REGISTRATION_API}/${id}`);
        return response.data;
    },

    /**
     * Get registrations by patient ID
     * @param patientId Patient ID
     * @returns Promise with registration list
     */
    getRegistrationsByPatientId: async (patientCode: number) => {
        const response = await axiosInstance.get(`${REGISTRATION_API}/patient/${patientCode}`);
        return response.data;
    },

    /**
     * Get registrations by date
     * @param date Date in string format (YYYY-MM-DD)
     * @returns Promise with registration list
     */
    getRegistrationsByDate: async (date: string) => {
        const response = await axiosInstance.get(`${REGISTRATION_API}/date/${date}`);
        return response.data;
    },

    /**
     * Register a new patient
     * @param registrationData Registration data with new patient info
     * @returns Promise with created registration data
     */
    registerNewPatient: async (registrationData: CreateRegistrationNewPatient) => {
        const response = await axiosInstance.post(`${REGISTRATION_API}/new-patient`, registrationData);
        return response.data;
    },

    /**
     * Register an existing patient
     * @param registrationData Registration data with existing patient ID
     * @returns Promise with created registration data
     */
    registerExistingPatient: async (registrationData: CreateRegistrationExistingPatient) => {
        const response = await axiosInstance.post(`${REGISTRATION_API}/existing-patient`, registrationData);
        return response.data;
    },

    /**
     * Update registration priority
     * @param updateData Update data with registration ID and new priority
     * @returns Promise with updated registration data
     */
    updatePriority: async (updateData: UpdateRegistrationPriority) => {
        const response = await axiosInstance.put(`${REGISTRATION_API}/priority`, updateData);
        return response.data;
    },

    /**
     * Resolve a queue (mark a registration as in progress)
     * @param resolveData Resolve data with registration ID and doctor ID
     * @returns Promise with updated registration data
     */
    resolveQueue: async (resolveData: ResolveRegistrationQueue) => {
        const response = await axiosInstance.put(`${REGISTRATION_API}/resolve-queue`, resolveData);
        return response.data;
    },

    /**
     * Delete a registration by ID
     * @param id Registration ID to delete
     * @returns Promise with response data
     */
    deleteRegistration: async (id: number) => {
        const response = await axiosInstance.delete(`${REGISTRATION_API}/${id}`);
        return response.data;
    }
};
