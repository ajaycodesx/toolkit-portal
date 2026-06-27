import { create } from "zustand";
import api from "@/lib/api";

const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initialize: async () => {
    set({ isLoading: true });
    try {
      const accessToken = localStorage.getItem("access_token");
      const refreshToken = localStorage.getItem("refresh_token");
      
      if (accessToken && refreshToken) {
        set({ accessToken, refreshToken, isAuthenticated: true });
        // Fetch current user details
        const response = await api.get("/auth/me");
        set({ user: response.data, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      // Token expired or invalid during startup
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post("/auth/login", { email, password });
      const { access_token, refresh_token } = response.data;
      
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);
      
      set({ accessToken: access_token, refreshToken: refresh_token, isAuthenticated: true });
      
      // Fetch profile details
      const profileResponse = await api.get("/auth/me");
      set({ user: profileResponse.data, isLoading: false });
      return profileResponse.data;
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Invalid email or password";
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },

  register: async (email, password, fullName) => {
    set({ isLoading: true, error: null });
    try {
      await api.post("/auth/register", {
        email,
        password,
        full_name: fullName,
      });
      set({ isLoading: false });
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Registration failed";
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, error: null });
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put("/auth/profile", data);
      set({ user: response.data, isLoading: false });
      return response.data;
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Failed to update profile";
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },
}));

export default useAuthStore;
