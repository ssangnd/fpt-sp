import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';

/**
 * Revenue Service
 * Handles all revenue-related API calls
 */
class RevenueService {
  /**
   * Get revenue data
   * @param {Object} options - Query options
   * @param {string} options.time_filter - 'day' | 'week' | 'month' | 'year'
   * @param {string} options.start_date - Start date (YYYY-MM-DD)
   * @param {string} options.end_date - End date (YYYY-MM-DD)
   * @param {number} options.top_customers_limit - Limit for top customers (optional)
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getRevenue(options = {}) {
    try {
      const params = {};
      
      if (options.time_filter) {
        params.time_filter = options.time_filter;
      }
      if (options.start_date) {
        params.start_date = options.start_date;
      }
      if (options.end_date) {
        params.end_date = options.end_date;
      }
      if (options.top_customers_limit) {
        params.top_customers_limit = options.top_customers_limit;
      }

      const response = await apiClient.get(API_ENDPOINTS.DASHBOARD.REVENUE, {
        params,
      });

      return {
        success: response.success,
        message: response.message,
        data: response.data,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new RevenueService();
