import { STORAGE_KEYS } from '../../utils/constants';

/**
 * Token Storage Utility
 * Manages authentication tokens in localStorage
 */
class TokenStorage {
  /**
   * Set access token
   * @param {string} token - Access token
   */
  setAccessToken(token) {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    }
  }

  /**
   * Get access token
   * @returns {string|null} Access token or null
   */
  getAccessToken() {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  /**
   * Set refresh token
   * @param {string} token - Refresh token
   */
  setRefreshToken(token) {
    if (token) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    }
  }

  /**
   * Get refresh token
   * @returns {string|null} Refresh token or null
   */
  getRefreshToken() {
    return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  }

  /**
   * Set token type
   * @param {string} type - Token type (e.g., 'Bearer')
   */
  setTokenType(type) {
    if (type) {
      localStorage.setItem(STORAGE_KEYS.TOKEN_TYPE, type);
    }
  }

  /**
   * Get token type
   * @returns {string|null} Token type or null
   */
  getTokenType() {
    return localStorage.getItem(STORAGE_KEYS.TOKEN_TYPE) || 'Bearer';
  }

  /**
   * Set token expiration
   * @param {number} expiresIn - Expiration time in seconds
   */
  setExpiresIn(expiresIn) {
    if (expiresIn) {
      const expirationTime = Date.now() + expiresIn * 1000;
      localStorage.setItem(STORAGE_KEYS.EXPIRES_IN, expirationTime.toString());
    }
  }

  /**
   * Check if token is expired
   * @returns {boolean} True if token is expired
   */
  isTokenExpired() {
    const expirationTime = localStorage.getItem(STORAGE_KEYS.EXPIRES_IN);
    if (!expirationTime) return true;
    return Date.now() >= parseInt(expirationTime, 10);
  }

  /**
   * Set user information
   * @param {Object} user - User object
   */
  setUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }
  }

  /**
   * Get user information
   * @returns {Object|null} User object or null
   */
  getUser() {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  /**
   * Save all authentication data
   * @param {Object} authData - Authentication data object
   */
  saveAuthData(authData) {
    const { access_token, refresh_token, token_type, expires_in, user } = authData;
    
    if (access_token) this.setAccessToken(access_token);
    if (refresh_token) this.setRefreshToken(refresh_token);
    if (token_type) this.setTokenType(token_type);
    if (expires_in) this.setExpiresIn(expires_in);
    if (user) this.setUser(user);
  }

  /**
   * Clear all authentication data
   */
  clear() {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.TOKEN_TYPE);
    localStorage.removeItem(STORAGE_KEYS.EXPIRES_IN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user is authenticated
   */
  isAuthenticated() {
    const token = this.getAccessToken();
    return !!token && !this.isTokenExpired();
  }
}

// Export singleton instance
export default new TokenStorage();

