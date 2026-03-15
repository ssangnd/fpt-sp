import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';

/**
 * Mail Service
 * Handles all mail-related API calls
 */
class MailService {
  /**
   * Send training program email to client
   * @param {number} programId - Program ID
   * @param {string} clientEmail - Client email address
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async sendTrainingProgramEmail(programId, clientEmail) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.MAIL.SEND_TRAINING_PROGRAM,
        {
          program_id: programId,
          client_email: clientEmail,
        }
      );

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

  /**
   * Send meal plan email to client
   * @param {number} mealPlanId - Meal Plan ID
   * @param {string} clientEmail - Client email address
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async sendMealPlanEmail(mealPlanId, clientEmail) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.MAIL.SEND_MEAL_PLAN,
        {
          meal_plan_id: mealPlanId,
          client_email: clientEmail,
        }
      );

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
export default new MailService();

