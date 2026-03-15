import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';

/**
 * Dashboard Service
 * Handles all dashboard-related API calls
 */
class DashboardService {
  /**
   * Get dashboard overview data
   * @param {Object} options - Query options (checkins_limit, pending_payments_limit)
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async getOverview(options = {}) {
    try {
      const params = {};
      if (options.checkins_limit) {
        params.checkins_limit = options.checkins_limit;
      }
      if (options.pending_payments_limit) {
        params.pending_payments_limit = options.pending_payments_limit;
      }

      const response = await apiClient.get(API_ENDPOINTS.DASHBOARD.OVERVIEW, {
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
export default new DashboardService();
