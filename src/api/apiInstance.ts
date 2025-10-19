// services/api.ts
import axios from "axios";

const API_BASE_URL = "https://api.homeshadesuae.com";
// const API_BASE_URL = "http://localhost:4001";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const response = await api.post("/admin/refreshaccesstoken", {
            refreshToken,
          });
          
          const { accessToken } = response.data.data;
          localStorage.setItem("accessToken", accessToken);
          
          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh token failed, logout user
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
          window.location.href = "/login";
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token, logout user
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

// Handle API errors
export const handleApiError = (error: any) => {
  if (error.response) {
    console.error("API Error:", error.response.data);
    return error.response.data.message || "An error occurred";
  } else if (error.request) {
    console.error("Network Error:", error.request);
    return "Network error. Please check your connection.";
  } else {
    console.error("Error:", error.message);
    return "An unexpected error occurred.";
  }
};

// Generic API request function
export const apiRequest = async <T = any>(
  method: string,
  url: string,
  data?: any,
  headers?: any
): Promise<T> => {
  try {
    const response = await api({
      method,
      url,
      data,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    });
    return response.data;
  } catch (error) {
    const errorMessage = handleApiError(error);
    throw new Error(errorMessage);
  }
};

export default api;