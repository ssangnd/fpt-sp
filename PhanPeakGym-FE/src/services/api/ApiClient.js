import { API_CONFIG, HTTP_STATUS } from '../../utils/constants';
import TokenStorage from '../storage/TokenStorage';

/**
 * API Error Class
 */
export class ApiError extends Error {
  constructor(message, statusCode, error = null, details = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.error = error;
    this.details = details || (error?.details || null);
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Base API Client Class
 * Provides a structured, reusable, and extensible API client
 */
class ApiClient {
  constructor(baseURL = API_CONFIG.BASE_URL) {
    this.baseURL = baseURL;
    this.timeout = API_CONFIG.TIMEOUT;
    this.defaultHeaders = { ...API_CONFIG.DEFAULT_HEADERS };
    
    // Request interceptors
    this.requestInterceptors = [];
    
    // Response interceptors
    this.responseInterceptors = [];
    
    // Error handlers
    this.errorHandlers = new Map();
  }

  /**
   * Add request interceptor
   * @param {Function} interceptor - Interceptor function
   */
  addRequestInterceptor(interceptor) {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   * @param {Function} interceptor - Interceptor function
   */
  addResponseInterceptor(interceptor) {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Add error handler for specific status code
   * @param {number} statusCode - HTTP status code
   * @param {Function} handler - Error handler function
   */
  addErrorHandler(statusCode, handler) {
    this.errorHandlers.set(statusCode, handler);
  }

  /**
   * Apply request interceptors
   * @param {Object} config - Request config
   * @returns {Object} Modified config
   */
  async applyRequestInterceptors(config) {
    let modifiedConfig = { ...config };
    
    for (const interceptor of this.requestInterceptors) {
      modifiedConfig = await interceptor(modifiedConfig);
    }
    
    return modifiedConfig;
  }

  /**
   * Apply response interceptors
   * @param {Response} response - Fetch response
   * @returns {Response} Modified response
   */
  async applyResponseInterceptors(response) {
    let modifiedResponse = response;
    
    for (const interceptor of this.responseInterceptors) {
      modifiedResponse = await interceptor(modifiedResponse);
    }
    
    return modifiedResponse;
  }

  /**
   * Build request URL
   * @param {string} endpoint - API endpoint
   * @returns {string} Full URL
   */
  buildURL(endpoint) {
    // If endpoint is already a full URL, return it as is
    if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
      return endpoint;
    }
    
    // Remove leading slash if present
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    // Remove trailing slash from baseURL if present
    const cleanBaseURL = this.baseURL.endsWith('/') ? this.baseURL.slice(0, -1) : this.baseURL;
    return `${cleanBaseURL}/${cleanEndpoint}`;
  }

  /**
   * Build request headers
   * @param {Object} customHeaders - Custom headers
   * @returns {Object} Merged headers
   */
  buildHeaders(customHeaders = {}) {
    const headers = { ...this.defaultHeaders, ...customHeaders };
    
    // Add authorization token if available
    const token = TokenStorage.getAccessToken();
    const tokenType = TokenStorage.getTokenType();
    
    if (token && !headers.Authorization) {
      headers.Authorization = `${tokenType} ${token}`;
    }
    
    // Add Accept-Language header if not provided
    if (!headers['Accept-Language'] && typeof window !== 'undefined') {
      const storedLang = localStorage.getItem('app_language') || 'vi';
      headers['Accept-Language'] = storedLang;
    }
    
    return headers;
  }

  /**
   * Handle API response
   * @param {Response} response - Fetch response
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Parsed response data
   */
  async handleResponse(response, options = {}) {
    // Apply response interceptors
    const interceptedResponse = await this.applyResponseInterceptors(response);
    
    // Get response data
    const contentType = interceptedResponse.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      data = await interceptedResponse.json();
    } else {
      data = await interceptedResponse.text();
    }

    // Check if response is successful
    if (!interceptedResponse.ok) {
      // Check for custom error handler
      const errorHandler = this.errorHandlers.get(interceptedResponse.status);
      if (errorHandler) {
        // Pass options to error handler to check if should skip redirect
        const shouldSkipRedirect = options.skipAuthRedirect || 
          window.location.pathname === '/login' || 
          window.location.pathname === '/';
        await errorHandler(data, interceptedResponse, { skipRedirect: shouldSkipRedirect });
      }
      
      // Extract error message and details
      const { message, details } = this.extractErrorMessage(data, interceptedResponse.status);
      
      throw new ApiError(
        message,
        interceptedResponse.status,
        data.error || data,
        details
      );
    }

    // Return standardized response
    return {
      success: data.success !== undefined ? data.success : true,
      statusCode: data.statusCode || interceptedResponse.status,
      message: data.message || 'Success',
      data: data.data || data,
      timestamp: data.timestamp,
      path: data.path,
    };
  }

  /**
   * Extract error message from response
   * @param {Object|string} data - Response data
   * @param {number} statusCode - HTTP status code
   * @returns {Object} Error message and details
   */
  extractErrorMessage(data, statusCode) {
    let message = '';
    let details = null;
    
    if (typeof data === 'string') {
      message = data;
    } else if (data?.message) {
      message = data.message;
      // Extract details if available
      if (data?.error?.details) {
        details = data.error.details;
      } else if (data?.details) {
        details = data.details;
      }
    } else if (data?.error?.message) {
      message = data.error.message;
      if (data.error.details) {
        details = data.error.details;
      }
    } else {
      // Default error messages
      const defaultMessages = {
        [HTTP_STATUS.BAD_REQUEST]: 'Yêu cầu không hợp lệ',
        [HTTP_STATUS.UNAUTHORIZED]: 'Không có quyền truy cập',
        [HTTP_STATUS.FORBIDDEN]: 'Bị cấm truy cập',
        [HTTP_STATUS.NOT_FOUND]: 'Không tìm thấy',
        [HTTP_STATUS.INTERNAL_SERVER_ERROR]: 'Lỗi máy chủ',
      };
      message = defaultMessages[statusCode] || 'Đã xảy ra lỗi';
    }
    
    return { message, details };
  }

  /**
   * Make HTTP request
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async request(method, endpoint, options = {}) {
    const {
      body,
      headers: customHeaders = {},
      params = {},
      timeout = this.timeout,
      skipAuthRedirect = false, // Option to skip auto redirect on 401
    } = options;

    // Build URL with query parameters
    let url = this.buildURL(endpoint);
    if (Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params);
      url += `?${searchParams.toString()}`;
    }

    // Check if body is FormData (for file uploads)
    const isFormData = body instanceof FormData;

    // Build headers
    const headers = this.buildHeaders(customHeaders);
    
    // Remove Content-Type header for FormData (browser will set it with boundary)
    if (isFormData) {
      delete headers['Content-Type'];
    }

    // Build request config
    let config = {
      method: method.toUpperCase(),
      headers,
      body: isFormData ? body : (body ? JSON.stringify(body) : undefined),
    };

    // Apply request interceptors
    config = await this.applyRequestInterceptors(config);

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return await this.handleResponse(response, options);
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new ApiError('Request timeout', 408);
      }
      
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Network or other errors
      throw new ApiError(
        error.message || 'Network error',
        0,
        error
      );
    }
  }

  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async get(endpoint, options = {}) {
    return this.request('GET', endpoint, options);
  }

  /**
   * POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} body - Request body
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async post(endpoint, body = {}, options = {}) {
    return this.request('POST', endpoint, { ...options, body });
  }

  /**
   * PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} body - Request body
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async put(endpoint, body = {}, options = {}) {
    return this.request('PUT', endpoint, { ...options, body });
  }

  /**
   * PATCH request
   * @param {string} endpoint - API endpoint
   * @param {Object} body - Request body
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async patch(endpoint, body = {}, options = {}) {
    return this.request('PATCH', endpoint, { ...options, body });
  }

  /**
   * DELETE request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, options);
  }
}

// Create and configure default instance
const apiClient = new ApiClient();

// Add default request interceptor for logging (can be removed in production)
if (import.meta.env.DEV) {
  apiClient.addRequestInterceptor((config) => {
    console.log('[API Request]', config.method, config.url || config);
    return config;
  });
}

// Add default response interceptor for logging (can be removed in production)
if (import.meta.env.DEV) {
  apiClient.addResponseInterceptor((response) => {
    console.log('[API Response]', response.status, response.statusText);
    return response;
  });
}

// Add error handler for 401 Unauthorized
// Only redirect if not already on login page (to avoid redirect loop on login failure)
apiClient.addErrorHandler(HTTP_STATUS.UNAUTHORIZED, async (data, response, options = {}) => {
  // Clear authentication data on unauthorized
  TokenStorage.clear();
  // Only redirect to login page if not already there and not skipping redirect
  // This prevents redirect when login fails (user is already on login page)
  if (!options.skipRedirect) {
    const currentPath = window.location.pathname;
    if (currentPath !== '/login' && currentPath !== '/') {
      window.location.href = '/login';
    }
  }
});

export default apiClient;

