import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';
import TrainingProgramTemplate from '../../models/TrainingProgramTemplate';
import TrainingProgram from '../../models/TrainingProgram';

/**
 * Training Program Service
 * Handles all training program-related API calls
 */
class TrainingProgramService {
  /**
   * Get list of training program templates
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<TrainingProgramTemplate>, message: string}>}
   */
  async getTemplates(options = {}) {
    try {
      const params = { ...options.params };
      if (options.activeOnly !== undefined) {
        params.activeOnly = options.activeOnly;
      }

      const response = await apiClient.get(API_ENDPOINTS.TRAINING_PROGRAMS.TEMPLATES, {
        params,
      });

      // Transform API response to TrainingProgramTemplate models
      const templates = TrainingProgramTemplate.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: templates,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get template by ID
   * @param {number} id - Template ID
   * @returns {Promise<{success: boolean, data: TrainingProgramTemplate, message: string}>}
   */
  async getTemplateById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.TRAINING_PROGRAMS.TEMPLATE_DETAIL(id));

      const templateData = TrainingProgramTemplate.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: templateData,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create training program template
   * @param {Object} templateData - Template data
   * @returns {Promise<{success: boolean, data: TrainingProgramTemplate, message: string}>}
   */
  async createTemplate(templateData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.TRAINING_PROGRAMS.TEMPLATE_CREATE,
        templateData
      );

      const templateDataResult = TrainingProgramTemplate.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: templateDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create section with items (bulk)
   * @param {number} templateId - Template ID
   * @param {Object} sectionData - Section data with items
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async createSectionWithItems(templateId, sectionData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.TRAINING_PROGRAMS.SECTION_WITH_ITEMS(templateId),
        sectionData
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
   * Update section with items (bulk)
   * @param {number} templateId - Template ID
   * @param {number} sectionId - Section ID
   * @param {Object} sectionData - Section data with items
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async updateSectionWithItems(templateId, sectionId, sectionData) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.TRAINING_PROGRAMS.UPDATE_SECTION_WITH_ITEMS(templateId, sectionId),
        sectionData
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
   * Get list of training programs
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<TrainingProgram>, message: string}>}
   */
  async getPrograms(options = {}) {
    try {
      const params = { ...options.params };

      const response = await apiClient.get(API_ENDPOINTS.TRAINING_PROGRAMS.LIST, {
        params,
      });

      // Transform API response to TrainingProgram models
      const programs = TrainingProgram.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: programs,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get training program by ID
   * @param {number} id - Program ID
   * @returns {Promise<{success: boolean, data: TrainingProgram, message: string}>}
   */
  async getProgramById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.TRAINING_PROGRAMS.PROGRAM_DETAIL(id));

      const programData = TrainingProgram.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: programData,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create training program
   * @param {Object} programData - Program data
   * @returns {Promise<{success: boolean, data: TrainingProgram, message: string}>}
   */
  async createProgram(programData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.TRAINING_PROGRAMS.CREATE,
        programData
      );

      const programDataResult = TrainingProgram.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: programDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create section with items for training program
   * @param {number} programId - Program ID
   * @param {Object} sectionData - Section data with items
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async createProgramSectionWithItems(programId, sectionData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.TRAINING_PROGRAMS.PROGRAM_SECTIONS_WITH_ITEMS(programId),
        sectionData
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
   * Clone template to create a new training program
   * @param {number} templateId - Template ID
   * @param {Object} programData - Program data (client_id, created_by, week, description)
   * @returns {Promise<{success: boolean, data: TrainingProgram, message: string}>}
   */
  async cloneTemplateToProgram(templateId, programData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.TRAINING_PROGRAMS.TEMPLATE_CLONE(templateId),
        {
          template_id: templateId,
          ...programData,
        }
      );

      const programDataResult = TrainingProgram.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: programDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update section with items for training program
   * @param {number} programId - Program ID
   * @param {number} sectionId - Section ID
   * @param {Object} sectionData - Section data with items
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async updateProgramSectionWithItems(programId, sectionId, sectionData) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.TRAINING_PROGRAMS.UPDATE_PROGRAM_SECTION_WITH_ITEMS(programId, sectionId),
        sectionData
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
export default new TrainingProgramService();

