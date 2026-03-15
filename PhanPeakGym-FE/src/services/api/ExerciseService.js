import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';
import { getCurrentLanguage } from '../../utils/language';
import Exercise from '../../models/Exercise';
import Category from '../../models/Category';
import MuscleGroup from '../../models/MuscleGroup';

/**
 * Exercise Service
 * Handles all exercise-related API calls
 */
class ExerciseService {
  /**
   * Get list of exercises
   * @param {Object} options - Query options
   * @param {string} options.lang - Language code (default: current language)
   * @param {Object} options.params - Additional query parameters
   * @returns {Promise<{success: boolean, data: Array<Exercise>, message: string}>}
   */
  async getExercises(options = {}) {
    try {
      const lang = options.lang || getCurrentLanguage();
      const params = {
        lang,
        ...options.params,
      };

      const response = await apiClient.get(API_ENDPOINTS.EXERCISES.LIST, {
        params,
      });

      // Transform API response to Exercise models
      const exercises = Exercise.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: exercises,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get exercise by ID
   * @param {number} id - Exercise ID
   * @param {Object} options - Query options
   * @param {string} options.lang - Language code (default: current language)
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async getExerciseById(id, options = {}) {
    try {
      const lang = options.lang || getCurrentLanguage();
      const params = {
        lang,
        ...options.params,
      };

      const response = await apiClient.get(API_ENDPOINTS.EXERCISES.DETAIL(id), {
        params,
      });

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new exercise with file uploads (multipart form-data)
   * @param {FormData} formData - FormData containing files and exercise data
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async createExerciseWithFiles(formData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.EXERCISES.CREATE,
        formData
      );

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new exercise with image URLs (JSON)
   * @param {Object} exerciseData - Exercise data with images array
   * @param {Array} exerciseData.images - Array of {url: string, order: number, caption?: string}
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async createExerciseWithURLs(exerciseData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.EXERCISES.CREATE,
        exerciseData
      );

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new exercise without images (JSON)
   * @param {Object} exerciseData - Exercise data without images
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async createExercise(exerciseData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.EXERCISES.CREATE,
        exerciseData
      );

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update exercise
   * @param {number} id - Exercise ID
   * @param {Object} exerciseData - Exercise data
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async updateExercise(id, exerciseData) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.EXERCISES.UPDATE(id),
        exerciseData
      );

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete exercise
   * @param {number} id - Exercise ID
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async deleteExercise(id) {
    try {
      const response = await apiClient.delete(API_ENDPOINTS.EXERCISES.DELETE(id));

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
   * Get list of categories
   * @param {Object} options - Query options
   * @param {string} options.lang - Language code (default: current language)
   * @returns {Promise<{success: boolean, data: Array<Category>, message: string}>}
   */
  async getCategories(options = {}) {
    try {
      const lang = options.lang || getCurrentLanguage();
      const params = {
        lang,
        ...options.params,
      };

      const response = await apiClient.get(API_ENDPOINTS.EXERCISES.CATEGORIES, {
        params,
      });

      // Transform API response to Category models
      const categories = (response.data || []).map(data => Category.fromAPI(data));

      return {
        success: response.success,
        message: response.message,
        data: categories,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get list of muscle groups
   * @param {Object} options - Query options
   * @param {string} options.lang - Language code (default: current language)
   * @returns {Promise<{success: boolean, data: Array<MuscleGroup>, message: string}>}
   */
  async getMuscleGroups(options = {}) {
    try {
      const lang = options.lang || getCurrentLanguage();
      const params = {
        lang,
        ...options.params,
      };

      const response = await apiClient.get(API_ENDPOINTS.EXERCISES.MUSCLE_GROUPS, {
        params,
      });

      // Transform API response to MuscleGroup models
      const muscleGroups = (response.data || []).map(data => MuscleGroup.fromAPI(data));

      return {
        success: response.success,
        message: response.message,
        data: muscleGroups,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create category
   * @param {Object} categoryData - Category data
   * @returns {Promise<{success: boolean, data: Category, message: string}>}
   */
  async createCategory(categoryData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.EXERCISES.CATEGORIES,
        categoryData
      );

      const category = Category.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: category,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create muscle group
   * @param {Object} muscleGroupData - Muscle group data
   * @returns {Promise<{success: boolean, data: MuscleGroup, message: string}>}
   */
  async createMuscleGroup(muscleGroupData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.EXERCISES.MUSCLE_GROUPS,
        muscleGroupData
      );

      const muscleGroup = MuscleGroup.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: muscleGroup,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update category
   * @param {number} id - Category ID
   * @param {Object} categoryData - Category data
   * @returns {Promise<{success: boolean, data: Category, message: string}>}
   */
  async updateCategory(id, categoryData) {
    try {
      const response = await apiClient.patch(
        `${API_ENDPOINTS.EXERCISES.CATEGORIES}/${id}`,
        categoryData
      );

      const category = Category.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: category,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update muscle group
   * @param {number} id - Muscle group ID
   * @param {Object} muscleGroupData - Muscle group data
   * @returns {Promise<{success: boolean, data: MuscleGroup, message: string}>}
   */
  async updateMuscleGroup(id, muscleGroupData) {
    try {
      const response = await apiClient.patch(
        `${API_ENDPOINTS.EXERCISES.MUSCLE_GROUPS}/${id}`,
        muscleGroupData
      );

      const muscleGroup = MuscleGroup.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: muscleGroup,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Add images to exercise (multipart form-data)
   * @param {number} id - Exercise ID
   * @param {FormData} formData - FormData containing imageFiles
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async addExerciseImages(id, formData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.EXERCISES.ADD_IMAGES(id),
        formData
      );

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete a specific image from exercise
   * @param {number} id - Exercise ID
   * @param {string} imageUrl - URL of the image to delete
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async deleteExerciseImage(id, imageUrl) {
    try {
      const response = await apiClient.delete(
        API_ENDPOINTS.EXERCISES.DELETE_IMAGE(id, imageUrl)
      );

      const exercise = response.data ? Exercise.fromAPI(response.data) : null;

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete all images from exercise
   * @param {number} id - Exercise ID
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async deleteAllExerciseImages(id) {
    try {
      const response = await apiClient.delete(
        API_ENDPOINTS.EXERCISES.DELETE_ALL_IMAGES(id)
      );

      const exercise = response.data ? Exercise.fromAPI(response.data) : null;

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Reorder exercise images
   * @param {number} id - Exercise ID
   * @param {Array} imageOrders - Array of {url: string, order: number, caption?: string}
   * @returns {Promise<{success: boolean, data: Exercise, message: string}>}
   */
  async reorderExerciseImages(id, imageOrders) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.EXERCISES.REORDER_IMAGES(id),
        { imageOrders }
      );

      const exercise = Exercise.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: exercise,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new ExerciseService();

