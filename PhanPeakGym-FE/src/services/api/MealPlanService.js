import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';
import MealPlan from '../../models/MealPlan';

/**
 * MealPlan Service
 * Handles all meal plan related API calls
 */
class MealPlanService {
  /**
   * Get all meal plans
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<MealPlan>, message: string}>}
   */
  async getMealPlans(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.MEAL_PLANS.LIST, {
        params: options.params || {},
      });

      // Transform API response to MealPlan models
      const mealPlans = MealPlan.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: mealPlans,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get meal plan by ID
   * @param {number} id - Meal plan ID
   * @returns {Promise<{success: boolean, data: MealPlan, message: string}>}
   */
  async getMealPlanById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.MEAL_PLANS.DETAIL(id));

      const mealPlan = MealPlan.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: mealPlan,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get meal plans by client ID
   * @param {number} clientId - Client ID
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<MealPlan>, message: string}>}
   */
  async getMealPlansByClient(clientId, options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.MEAL_PLANS.CLIENT_MEAL_PLANS(clientId), {
        params: options.params || {},
      });

      const mealPlans = MealPlan.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: mealPlans,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create a new meal plan
   * @param {Object} mealPlanData - Meal plan data
   * @param {number} mealPlanData.client_id - Client ID
   * @param {number} mealPlanData.created_by - Creator user ID
   * @param {number} mealPlanData.week - Week number
   * @param {string} mealPlanData.description - Description
   * @returns {Promise<{success: boolean, data: MealPlan, message: string}>}
   */
  async createMealPlan(mealPlanData) {
    try {
      const response = await apiClient.post(API_ENDPOINTS.MEAL_PLANS.CREATE, mealPlanData);

      const mealPlan = MealPlan.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: mealPlan,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Add meal items in bulk to a meal plan
   * @param {number} mealPlanId - Meal plan ID
   * @param {Array<Object>} items - Array of meal items
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async addMealItems(mealPlanId, items) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.MEAL_PLANS.ADD_ITEMS_BULK(mealPlanId),
        { items }
      );

      return {
        success: response.success,
        message: response.message,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update meal items in bulk (can add, update, or delete items)
   * @param {number} mealPlanId - Meal plan ID
   * @param {Array<Object>} items - Array of meal items (with id for update, without id for new)
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async updateMealItems(mealPlanId, items) {
    try {
      const response = await apiClient.put(
        API_ENDPOINTS.MEAL_PLANS.UPDATE_ITEMS_BULK(mealPlanId),
        { items }
      );

      return {
        success: response.success,
        message: response.message,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new MealPlanService();
