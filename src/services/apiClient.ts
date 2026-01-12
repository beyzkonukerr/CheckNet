import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { logger } from '../utils/logger';
import { analytics } from '../utils/analytics';
import { cache } from '../utils/cache';
import { apiRateLimiter } from '../utils/rateLimiter';
import { buildApiUrl } from '../utils/apiVersioning';

interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

class ApiClient {
  private client: AxiosInstance;
  private authToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: buildApiUrl(''),
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add auth token if available
        if (this.authToken) {
          config.headers.Authorization = `Bearer ${this.authToken}`;
        }

        // Check rate limit
        const identifier = this.authToken || 'anonymous';
        if (!apiRateLimiter.isAllowed(identifier)) {
          const resetTime = apiRateLimiter.getResetTime(identifier);
          const waitTime = resetTime - Date.now();
          return Promise.reject(
            new Error(`Rate limit exceeded. Please wait ${Math.ceil(waitTime / 1000)} seconds.`)
          );
        }

        // Check cache for GET requests
        if (config.method === 'get' && config.url) {
          const cacheKey = this.getCacheKey(config);
          const cached = cache.get(cacheKey);
          if (cached) {
            return Promise.resolve({ ...config, data: cached } as any);
          }
        }

        // Log request in development
        if (import.meta.env.DEV) {
          logger.debug('API Request', {
            method: config.method?.toUpperCase(),
            url: config.url,
            data: config.data,
          });
        }

        return config;
      },
      (error) => {
        logger.error('API Request Error', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        // Cache GET responses
        if (response.config.method === 'get' && response.config.url) {
          const cacheKey = this.getCacheKey(response.config);
          cache.set(cacheKey, response.data, 300000); // 5 minutes cache
        }

        // Track successful API calls
        analytics.trackEvent({
          action: 'api_success',
          category: 'api',
          label: response.config.url || 'unknown',
        });

        return response;
      },
      (error: AxiosError) => {
        // Handle errors
        this.handleError(error);
        return Promise.reject(error);
      }
    );
  }

  private getCacheKey(config: AxiosRequestConfig): string {
    return `api:${config.method}:${config.url}:${JSON.stringify(config.params || {})}`;
  }

  private handleError(error: AxiosError): void {
    if (error.response) {
      // Server responded with error
      const status = error.response.status;
      const apiError = error.response.data as ApiError;
      const message = apiError?.message || error.message;

      logger.error('API Error', error, {
        status,
        url: error.config?.url,
        message,
        code: apiError?.code,
      });

      // Track error
      analytics.trackError(new Error(`API Error: ${message}`), {
        status,
        url: error.config?.url,
        code: apiError?.code,
      });

      // Handle specific error codes
      switch (status) {
        case 401:
          // Unauthorized - clear token
          this.setAuthToken(null);
          // Could trigger logout redirect here
          break;
        case 403:
          // Forbidden
          break;
        case 404:
          // Not found
          break;
        case 429:
          // Rate limited
          break;
        case 500:
        case 502:
        case 503:
          // Server errors
          break;
      }
    } else if (error.request) {
      // Request made but no response
      logger.error('API Network Error', error, {
        url: error.config?.url,
      });
      analytics.trackError(new Error('API Network Error'), {
        url: error.config?.url,
      });
    } else {
      // Something else happened
      logger.error('API Error', error);
      analytics.trackError(error as Error);
    }
  }

  setAuthToken(token: string | null): void {
    this.authToken = token;
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Store in localStorage
      if (typeof window !== 'undefined') {
        if (token) {
          localStorage.setItem('auth_token', token);
        } else {
          localStorage.removeItem('auth_token');
        }
      }
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  getAuthToken(): string | null {
    return this.authToken || (typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null);
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data.data || response.data as T;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data.data || response.data as T;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data.data || response.data as T;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return response.data.data || response.data as T;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data.data || response.data as T;
  }
}

export const apiClient = new ApiClient();
