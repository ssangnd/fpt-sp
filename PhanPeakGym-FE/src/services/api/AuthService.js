import apiClient from './ApiClient';
import TokenStorage from '../storage/TokenStorage';
import { API_ENDPOINTS } from '../../utils/constants';

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */
class AuthService {
  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User email
   * @param {string} credentials.password - User password
   * @returns {Promise<Object>} Authentication data
   */
  async login(credentials) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.AUTH.LOGIN,
        {
          email: credentials.email,
          password: credentials.password,
        },
        {
          skipAuthRedirect: true, // Skip auto redirect on login failure
        }
      );

      // Save authentication data
      if (response.data) {
        TokenStorage.saveAuthData(response.data);
        // Debug: Log saved tokens (remove in production)
        if (import.meta.env.DEV) {
          console.log('✅ Authentication data saved:', {
            hasAccessToken: !!response.data.access_token,
            hasRefreshToken: !!response.data.refresh_token,
            hasUser: !!response.data.user,
          });
        }
      }

      return {
        success: response.success,
        message: response.message,
        data: response.data,
      };
    } catch (error) {
      // Re-throw ApiError with proper handling
      throw error;
    }
  }

  /**
   * Logout user
   * @returns {Promise<Object>} Logout response
   */
  async logout() {
    try {
      const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
      
      // Clear local storage
      TokenStorage.clear();
      
      return {
        success: response.success,
        message: response.message,
      };
    } catch (error) {
      // Clear local storage even if API call fails
      TokenStorage.clear();
      throw error;
    }
  }

  /**
   * Refresh access token
   * @returns {Promise<Object>} New authentication data
   */
  async refreshToken() {
    try {
      const refreshToken = TokenStorage.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiClient.post(API_ENDPOINTS.AUTH.REFRESH, {
        refresh_token: refreshToken,
      });

      // Update authentication data
      if (response.data) {
        TokenStorage.saveAuthData(response.data);
      }

      return {
        success: response.success,
        message: response.message,
        data: response.data,
      };
    } catch (error) {
      // Clear storage on refresh failure
      TokenStorage.clear();
      throw error;
    }
  }

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile data
   */
  async getProfile() {
    try {
      const response = await apiClient.get(API_ENDPOINTS.AUTH.PROFILE);
      
      // Update user data in storage
      if (response.data) {
        TokenStorage.setUser(response.data);
      }

      return {
        success: response.success,
        message: response.message,
        data: response.data,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if authenticated
   */
  isAuthenticated() {
    return TokenStorage.isAuthenticated();
  }

  /**
   * Get current user
   * @returns {Object|null} User object or null
   */
  getCurrentUser() {
    return TokenStorage.getUser();
  }

  /**
   * Get access token
   * @returns {string|null} Access token or null
   */
  getAccessToken() {
    return TokenStorage.getAccessToken();
  }
}

// Export singleton instance
export default new AuthService();

