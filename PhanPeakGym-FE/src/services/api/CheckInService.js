import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';

/**
 * CheckIn Service
 * Handles all check-in related API calls
 */
class CheckInService {
  /**
   * Get all check-ins
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getCheckIns(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CHECKINS.LIST, {
        params: options.params || {},
      });

      // Transform API response to UI format
      const checkIns = (response.data || []).map(checkIn => this.transformCheckIn(checkIn));

      return {
        success: response.success,
        message: response.message,
        data: checkIns,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get check-in by ID
   * @param {number} id - Check-in ID
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getCheckInById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CHECKINS.DETAIL(id));

      const checkIn = this.transformCheckIn(response.data);

      return {
        success: response.success,
        message: response.message,
        data: checkIn,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get check-ins by client ID
   * @param {number} clientId - Client ID
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array, message: string}>}
   */
  async getCheckInsByClient(clientId, options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CHECKINS.CLIENT_CHECKINS(clientId), {
        params: options.params || {},
      });

      const checkIns = (response.data || []).map(checkIn => this.transformCheckIn(checkIn));

      return {
        success: response.success,
        message: response.message,
        data: checkIns,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Transform API check-in response to UI format
   * @param {Object} checkIn - Raw check-in data from API
   * @returns {Object} Transformed check-in data
   */
  transformCheckIn(checkIn) {
    return {
      id: checkIn.id,
      memberId: checkIn.client_id,
      memberName: checkIn.client?.full_name || 'Unknown',
      date: this.formatDate(checkIn.created_at),
      weight: checkIn.weight,
      height: checkIn.client?.height || null,
      bmi: this.calculateBMI(checkIn.weight, checkIn.client?.height),
      images: this.transformPhotos(checkIn.photos),
      notes: checkIn.note || '',
      // Additional fields from API
      bodyFat: checkIn.body_fat,
      neck: checkIn.neck,
      chest: checkIn.chest,
      waist: checkIn.waist,
      hip: checkIn.hip,
      thigh: checkIn.thigh,
      createdAt: checkIn.created_at,
      client: checkIn.client,
    };
  }

  /**
   * Transform photos array to images array
   * @param {Array|null} photos - Photos array from API
   * @returns {Array} Array of image URLs
   */
  transformPhotos(photos) {
    if (!photos || !Array.isArray(photos)) return [];
    return photos
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map(photo => photo.url)
      .filter(url => url); // Filter out any null/undefined URLs
  }

  /**
   * Calculate BMI from weight and height
   * @param {number} weight - Weight in kg
   * @param {number} height - Height in cm
   * @returns {number|null} BMI value or null if cannot calculate
   */
  calculateBMI(weight, height) {
    if (!weight || !height || height === 0) return null;
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    return Math.round(bmi * 10) / 10; // Round to 1 decimal place
  }

  /**
   * Format ISO date string to YYYY-MM-DD
   * @param {string} isoString - ISO 8601 date string
   * @returns {string|null} Formatted date string or null
   */
  formatDate(isoString) {
    if (!isoString) return null;
    try {
      return new Date(isoString).toISOString().split('T')[0];
    } catch (error) {
      console.error('Error formatting date:', error);
      return null;
    }
  }

  /**
   * Create a new check-in
   * @param {Object} checkInData - Check-in data
   * @param {number} checkInData.client_id - Client ID
   * @param {number} checkInData.weight - Weight in kg
   * @param {number} checkInData.body_fat - Body fat percentage
   * @param {number} checkInData.neck - Neck measurement in cm
   * @param {number} checkInData.chest - Chest measurement in cm
   * @param {number} checkInData.waist - Waist measurement in cm
   * @param {number} checkInData.hip - Hip measurement in cm
   * @param {number} checkInData.thigh - Thigh measurement in cm
   * @param {string} checkInData.note - Note
   * @param {File[]} checkInData.images - Array of image files
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async createCheckIn(checkInData) {
    try {
      const formData = new FormData();

      // Add text fields
      formData.append('client_id', checkInData.client_id);
      formData.append('weight', checkInData.weight || 0);
      formData.append('body_fat', checkInData.body_fat || 0);
      formData.append('neck', checkInData.neck || 0);
      formData.append('chest', checkInData.chest || 0);
      formData.append('waist', checkInData.waist || 0);
      formData.append('hip', checkInData.hip || 0);
      formData.append('thigh', checkInData.thigh || 0);
      formData.append('note', checkInData.note || '');

      // Add image files
      if (checkInData.images && Array.isArray(checkInData.images)) {
        checkInData.images.forEach((image) => {
          if (image instanceof File) {
            formData.append('images', image);
          }
        });
      }

      const response = await apiClient.post(API_ENDPOINTS.CHECKINS.CREATE, formData);

      const checkIn = this.transformCheckIn(response.data);

      return {
        success: response.success,
        message: response.message,
        data: checkIn,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new CheckInService();
