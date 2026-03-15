import apiClient from './ApiClient';
import { API_ENDPOINTS } from '../../utils/constants';
import Package from '../../models/Package';

/**
 * Package Service
 * Handles all package-related API calls
 */
class PackageService {
  /**
   * Get list of packages
   * @param {Object} options - Query options
   * @returns {Promise<{success: boolean, data: Array<Package>, message: string}>}
   */
  async getPackages(options = {}) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.PACKAGES.LIST, {
        params: options.params || {},
      });

      // Transform API response to Package models
      const packages = Package.fromAPIArray(response.data || []);

      return {
        success: response.success,
        message: response.message,
        data: packages,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get package by ID
   * @param {number} id - Package ID
   * @returns {Promise<{success: boolean, data: Package, message: string}>}
   */
  async getPackageById(id) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.PACKAGES.DETAIL(id));

      const packageData = Package.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: packageData,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create package
   * @param {Object} packageData - Package data
   * @returns {Promise<{success: boolean, data: Package, message: string}>}
   */
  async createPackage(packageData) {
    try {
      const response = await apiClient.post(
        API_ENDPOINTS.PACKAGES.CREATE,
        packageData
      );

      const packageDataResult = Package.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: packageDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update package
   * @param {number} id - Package ID
   * @param {Object} packageData - Package data
   * @returns {Promise<{success: boolean, data: Package, message: string}>}
   */
  async updatePackage(id, packageData) {
    try {
      const response = await apiClient.patch(
        API_ENDPOINTS.PACKAGES.UPDATE(id),
        packageData
      );

      const packageDataResult = Package.fromAPI(response.data);

      return {
        success: response.success,
        message: response.message,
        data: packageDataResult,
        statusCode: response.statusCode,
      };
    } catch (error) {
      throw error;
    }
  }
}

// Export singleton instance
export default new PackageService();

