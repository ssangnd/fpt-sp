import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';
import Contract from '../../models/Contract';

/**
 * Contract Service
 * Handles all contract-related API calls
 */
class ContractService {
  /**
   * Get list of contracts
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<Contract>, message: string}>}
   */
  async getContracts(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CONTRACTS.LIST, {
        params: options.params || {},
      });

      // Transform API response to Contract models
      const contracts = Contract.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: contracts,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get contract by ID
   * @param {number} id - Contract ID
   * @returns {Promise<{success: boolean, data: Contract, message: string}>}
   */
  async getContractById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CONTRACTS.DETAIL(id));

      const contract = Contract.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: contract,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new contract
   * @param {Object} contractData - Contract data
   * @returns {Promise<{success: boolean, data: Contract, message: string}>}
   */
  async createContract(contractData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.CONTRACTS.CREATE,
        contractData
      );

      const contract = Contract.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: contract,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update contract
   * @param {number} id - Contract ID
   * @param {Object} contractData - Contract data
   * @returns {Promise<{success: boolean, data: Contract, message: string}>}
   */
  async updateContract(id, contractData) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.CONTRACTS.UPDATE(id),
        contractData
      );

      const contract = Contract.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: contract,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete contract
   * @param {number} id - Contract ID
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async deleteContract(id) {
    try {
      const response = await apiClient.delete(API_ENDPOINTS.CONTRACTS.DELETE(id));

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
   * Get contracts by client ID
   * @param {number} clientId - Client ID
   * @returns {Promise<{success: boolean, data: Array<Contract>, message: string}>}
   */
  async getContractsByClientId(clientId) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.CONTRACTS.CLIENT_CONTRACTS(clientId));

      // Transform API response to Contract models
      const contracts = Contract.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: contracts,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create payment for a contract
   * @param {number} contractId - Contract ID
   * @param {Object} paymentData - Payment data
   * @param {number} paymentData.amount - Payment amount
   * @param {string} paymentData.method - Payment method (cash or bank_transfer)
   * @param {string} paymentData.note - Payment note
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async createPayment(contractId, paymentData) {
    try {
      // Ensure contractId is a number
      const contractIdNum = parseInt(contractId, 10);
      if (isNaN(contractIdNum)) {
        throw new Error('Invalid contract ID');
      }

      const response = await apiClient.post(
        API_ENDPOINTS.CONTRACTS.CREATE_PAYMENT(contractIdNum),
        {
          contract_id: contractIdNum,
          amount: paymentData.amount,
          method: paymentData.method,
          note: paymentData.note || null,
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
   * Update payment status and image
   * @param {number} contractId - Contract ID
   * @param {number} paymentId - Payment ID
   * @param {Object} paymentData - Payment update data
   * @param {string} paymentData.status - Payment status (pending, completed, cancelled)
   * @param {File} paymentData.image - Optional image file
   * @returns {Promise<{success: boolean, data: Object, message: string}>}
   */
  async updatePayment(contractId, paymentId, paymentData) {
    try {
      // Ensure IDs are numbers
      const contractIdNum = parseInt(contractId, 10);
      const paymentIdNum = parseInt(paymentId, 10);
      if (isNaN(contractIdNum) || isNaN(paymentIdNum)) {
        throw new Error('Invalid contract ID or payment ID');
      }

      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append('status', paymentData.status);

      // Add image if provided
      if (paymentData.image && paymentData.image instanceof File) {
        formData.append('image', paymentData.image);
      }

      const response = await apiClient.put(
        API_ENDPOINTS.CONTRACTS.UPDATE_PAYMENT(contractIdNum, paymentIdNum),
        formData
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
export default new ContractService();

