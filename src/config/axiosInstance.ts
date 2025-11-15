import axios from "axios";

declare module "axios" {
    export interface AxiosRequestConfig {
        withoutToast?: boolean;
        _retry?: boolean;
    }
}

import API_URL from './apiConfig';

const options = {
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 10000, // 10 seconds timeout
};

const axiosInstance = axios.create(options);

// Get tokens from Zustand store via localStorage
const getStoredState = () => {
    try {
        const storage = localStorage.getItem("auth-storage");
        if (storage) {
            return JSON.parse(storage).state;
        }
        return null;
    } catch (e) {
        console.error("Error accessing auth storage:", e);
        return null;
    }
};

const getRefreshToken = () => {
    const state = getStoredState();
    return state?.refreshToken;
};

const getAccessToken = () => {
    const state = getStoredState();
    return state?.token;
};

const setAccessToken = (token: string) => {
    // Update axios headers for future requests
    axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};

// Setup token on initial load if available
const token = getAccessToken();
if (token) {
    setAccessToken(token);
}

// Request interceptor
axiosInstance.interceptors.request.use((config) => {
    console.log(`${config.method?.toUpperCase()} ${config.url}`);
    return config;
});

// Response interceptor with refresh token logic
axiosInstance.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Check if error is due to expired token (e.g., 401 Unauthorized)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true; // Mark request as retried to prevent infinite loops

            try {
                // We'll use a direct API call to avoid circular dependencies
                const refreshToken = getRefreshToken();
                if (!refreshToken) {
                    // Redirect to login if no refresh token
                    window.location.href = "/login";
                    return Promise.reject(error);
                }

                // Call refresh token endpoint directly
                const refreshResponse = await axios.post(
                    `${API_URL}/api/v1/auth/refresh-token`,
                    refreshToken,
                    { headers: { "Content-Type": "application/json" } }
                );

                if (refreshResponse.data.status === 200) {
                    const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data.data;

                    // Update auth-storage directly since we can't use the store here
                    try {
                        const storage = localStorage.getItem("auth-storage");
                        if (storage) {
                            const parsed = JSON.parse(storage);
                            parsed.state.token = accessToken;

                            if (newRefreshToken) {
                                parsed.state.refreshToken = newRefreshToken;
                            }

                            localStorage.setItem("auth-storage", JSON.stringify(parsed));
                        }
                    } catch (e) {
                        console.error("Error updating auth storage:", e);
                    }

                    // Update token in headers
                    setAccessToken(accessToken);

                    // Update the original request's Authorization header
                    originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;

                    // Retry the original request
                    return axiosInstance(originalRequest);
                } else {
                    // Redirect to login on refresh failure
                    window.location.href = "/login";
                    return Promise.reject(error);
                }
            } catch (refreshError) {
                console.error("Token refresh failed:", refreshError);
                // Redirect to login
                window.location.href = "/login";
                return Promise.reject(refreshError);
            }
        }

        // Log error and reject if not a 401 or retry already attempted
        if (import.meta.env.DEV) {
            console.error(
                `Error ${error.response?.status || "unknown"}: ${error.response?.config?.url || ""}`,
                error.response?.data
            );
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;