import axiosInstance from '../config/axiosInstance';
import type { AuthResponse } from '../types/users';

// Base API URL for authentication endpoints
const AUTH_API = '/api/v1/auth';

/**
 * Service for handling authentication with the MediTrack API
 */
export const authService = {
    /**
     * Login with email and password
     * @param email User's email address
     * @param password User's password
     * @returns Promise with AuthResponse
     */
    login: async (email: string, password: string): Promise<AuthResponse> => {
        const response = await axiosInstance.post(`${AUTH_API}/login`, { email, password });
        return response.data;
    },

    /**
     * Register a new user
     * @param email User's email address
     * @param fullName User's full name
     * @param password User's password
     * @param phoneNumber User's phone number
     * @returns Promise with registration response
     */
    register: async (email: string, fullName: string, password: string, phoneNumber: string) => {
        const response = await axiosInstance.post(`${AUTH_API}/register`, {
            email,
            fullName,
            password,
            phoneNumber,
        });
        return response.data;
    },

    /**
     * Refresh the authentication token
     * @param refreshToken Current refresh token
     * @returns Promise with new tokens
     */
    refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
        const response = await axiosInstance.post(`${AUTH_API}/refresh-token`, refreshToken);
        return response.data;
    },

    /**
     * Change user's password
     * @param oldPassword Current password
     * @param newPassword New password
     * @returns Promise with response
     */
    changePassword: async (oldPassword: string, newPassword: string) => {
        const response = await axiosInstance.post(`${AUTH_API}/change-password`, {
            oldPassword,
            newPassword,
        });
        return response.data;
    },

    /**
     * Get current user information
     * @returns Promise with user information
     */
    getCurrentUser: async () => {
        const response = await axiosInstance.get('/api/users/me');
        return response.data;
    },

    /**
     * Reset user password (Admin only)
     * @param email User's email
     * @param password New password
     * @returns Promise with response
     */
    resetPassword: async (email: string, password: string) => {
        const response = await axiosInstance.post(`${AUTH_API}/reset-password`, {
            email,
            password,
        });
        return response.data;
    }
};