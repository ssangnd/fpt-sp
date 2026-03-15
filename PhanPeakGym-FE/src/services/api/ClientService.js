import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';
import Client from '../../models/Client';

/**
 * Client Service
 * Handles all client-related API calls
 */
class ClientService {
  /**
   * Get list of clients
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<Client>, message: string}>}
   */
  async getClients(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CLIENTS.LIST, {
        params: options.params || {},
      });

      // Transform API response to Client models
      const clients = Client.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: clients,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get client by ID
   * @param {number} id - Client ID
   * @returns {Promise<{success: boolean, data: Client, message: string}>}
   */
  async getClientById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CLIENTS.DETAIL(id));

      const clientData = Client.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: clientData,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create client
   * @param {Object} clientData - Client data
   * @returns {Promise<{success: boolean, data: Client, message: string}>}
   */
  async createClient(clientData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.CLIENTS.CREATE,
        clientData
      );

      const clientDataResult = Client.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: clientDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update client
   * @param {number} id - Client ID
   * @param {Object} clientData - Client data
   * @returns {Promise<{success: boolean, data: Client, message: string}>}
   */
  async updateClient(id, clientData) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.CLIENTS.UPDATE(id),
        clientData
      );

      const clientDataResult = Client.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: clientDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update client avatar
   * @param {number} id - Client ID
   * @param {File} avatarFile - Avatar image file
   * @returns {Promise<{success: boolean, data: Client, message: string}>}
   */
  async updateAvatar(id, avatarFile) {
    try {
      const formData = new FormData();
      formData.append('avatar', avatarFile);

      const response = await apiClient.put(
        API_ENDPOINTS.CLIENTS.UPDATE_AVATAR(id),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      const clientDataResult = Client.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: clientDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new ClientService();

