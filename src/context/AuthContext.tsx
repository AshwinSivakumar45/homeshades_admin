// context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import {
  AuthState,
  AdminUser,
  LoginCredentials,
  LoginResponse,
} from "../types";
import { apiRequest } from "../api/apiInstance";

interface AuthContextType {
  authState: AuthState;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshAccessToken: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Function to fetch user profile
  const fetchUserProfile = async (token: string): Promise<AdminUser | null> => {
    try {
      const response = await apiRequest("GET", "/admin/profile", null, {
        Authorization: `Bearer ${token}`,
      });
      return response.data;
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
      return null;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const storedAccessToken = localStorage.getItem("accessToken");
      const storedRefreshToken = localStorage.getItem("refreshToken");
      const storedUser = localStorage.getItem("user");

      if (storedAccessToken) {
        try {
          let userData: AdminUser | null = null;

          // Try to parse stored user data first
          if (storedUser) {
            try {
              const parsedUser = JSON.parse(storedUser);
              if (parsedUser.id && parsedUser.email) {
                userData = parsedUser;
              }
            } catch (parseError) {
              console.warn("Invalid user data in localStorage:", parseError);
            }
          }

          // If no valid user data in storage, fetch from API
          if (!userData) {
            userData = await fetchUserProfile(storedAccessToken);
            if (userData) {
              localStorage.setItem("user", JSON.stringify(userData));
            }
          }

          setAuthState({
            user: userData,
            accessToken: storedAccessToken,
            refreshToken: storedRefreshToken,
            isAuthenticated: true,
          });
        } catch (error) {
          console.error("Error initializing auth:", error);
          // Clear invalid tokens
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await apiRequest<LoginResponse>(
        "POST",
        "/admin/login",
        credentials
      );
      console.log("Login response:", response);

      const { accessToken, refreshToken } = response.data;

      if (!accessToken) {
        throw new Error("No access token received");
      }

      // Fetch user profile after login
      const userData = await fetchUserProfile(accessToken);

      // Store tokens and user data
      localStorage.setItem("accessToken", accessToken);
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      if (userData) {
        localStorage.setItem("user", JSON.stringify(userData));
      }

      setAuthState({
        user: userData,
        accessToken,
        refreshToken: refreshToken || null,
        isAuthenticated: true,
      });
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      if (authState.accessToken) {
        await apiRequest("POST", "/admin/logout", null, {
          Authorization: `Bearer ${authState.accessToken}`,
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      setAuthState({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  };

  const refreshAccessToken = async () => {
    try {
      const response = await apiRequest<LoginResponse>(
        "POST",
        "/admin/refreshaccesstoken",
        {
          refreshToken: authState.refreshToken,
        }
      );
      const { accessToken } = response.data;

      localStorage.setItem("accessToken", accessToken);
      setAuthState((prev) => ({
        ...prev,
        accessToken,
      }));
    } catch (error) {
      console.error("Token refresh error:", error);
      await logout();
    }
  };

  const value = {
    authState,
    login,
    logout,
    refreshAccessToken,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
