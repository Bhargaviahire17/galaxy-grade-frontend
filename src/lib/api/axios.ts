import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { useAuthStore } from '@/stores/auth.store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Flag to prevent multiple simultaneous logout triggers
let isLoggingOut = false;

// Create axios instance with proper base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Log configuration on startup
if (process.env.NODE_ENV === 'development') {
  console.log(`🔌 [API] Configured with baseURL: ${API_BASE_URL}`);
}

// Helper to get token from Zustand store or localStorage
const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  // Get token from Zustand store first
  const zustandToken = useAuthStore.getState().token;
  if (zustandToken) return zustandToken;
  
  // Fallback: try to get from localStorage directly
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed?.state?.token || null;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
};

// Request interceptor to add JWT token and logging
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Enable logging in development or via localStorage flag
    const shouldLog = process.env.NODE_ENV === 'development' ||
                      (typeof window !== 'undefined' && localStorage.getItem('DEBUG_API') === 'true');

    if (shouldLog) {
      // Build full URL by combining baseURL with the request URL
      const fullUrl = config.baseURL
        ? `${config.baseURL}${config.url}`
        : config.url;
      console.log(`🚀 [API Request] ${config.method?.toUpperCase()} ${fullUrl}`, config.params || '');
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    // Log failed requests for debugging
    const shouldLog = process.env.NODE_ENV === 'development' ||
                      (typeof window !== 'undefined' && localStorage.getItem('DEBUG_API') === 'true');
    if (shouldLog && error.config) {
      const fullUrl = error.config.baseURL
        ? `${error.config.baseURL}${error.config.url}`
        : error.config.url;
      console.error(`❌ [API Error] ${error.config.method?.toUpperCase()} ${fullUrl} - ${error.response?.status} ${error.response?.statusText}`);
    }

    // Handle 403 Forbidden - insufficient permissions
    if (error.response?.status === 403) {
      console.error('🚫 [API] Forbidden (403):', error.config?.url, error.response.data?.message || error.response.data);
      return Promise.reject(error);
    }

    // Handle 429 Too Many Requests - Rate limiting
    if (error.response?.status === 429) {
      console.warn('🚦 Rate limited (429). Please wait before making more requests.');
      // Could add retry logic here with exponential backoff
      // For now, just reject to prevent infinite loops
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized - but prevent infinite loops
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        const requestUrl = error.config?.url || '';
        
        // SKIP 401 handling if:
        // 1. Already on login page
        // 2. Request is to auth endpoints (login, logout, first-login-password)
        // 3. No token exists (user not logged in)
        const isAuthRoute = currentPath.includes('/login') || currentPath.includes('/change-password');
        const isAuthRequest = 
          requestUrl.includes('/auth/login') || 
          requestUrl.includes('/auth/logout') ||
          requestUrl.includes('/users/first-login-password');
        const hasToken = !!getAuthToken();
        
        if (isAuthRoute || isAuthRequest || !hasToken) {
          // Just reject without triggering logout
          return Promise.reject(error);
        }
        
        // Prevent multiple simultaneous logout triggers
        if (isLoggingOut) {
          return Promise.reject(error);
        }
        
        isLoggingOut = true;
        
        // Clear token BEFORE calling logout to prevent race conditions
        const { logout } = useAuthStore.getState();
        logout();
        
        // Redirect to login if not already there
        if (!currentPath.includes('/login')) {
          window.location.href = '/login';
        }
        
        // Reset flag after a delay (in case of page reload/navigation)
        setTimeout(() => {
          isLoggingOut = false;
        }, 1000);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
