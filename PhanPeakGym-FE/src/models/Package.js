/**
 * Package Model
 * Represents a service package
 */
export class Package {
  constructor(data = {}) {
    this.id = data.id || null;
    this.name = data.name || '';
    this.durationDays = data.duration_days || data.durationDays || 0;
    this.price = data.price || '0.00';
    this.description = data.description || '';
    this.createdAt = data.created_at || data.createdAt || null;
    this.updatedAt = data.updated_at || data.updatedAt || null;
  }

  /**
   * Get formatted price
   * @returns {string} Formatted price with VND currency
   */
  getFormattedPrice() {
    const price = parseFloat(this.price) || 0;
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  }

  /**
   * Get duration text
   * @returns {string} Duration text (e.g., "30 ngày", "2 tháng")
   */
  getDurationText() {
    const days = this.durationDays;
    if (days < 30) {
      return `${days} ngày`;
    } else if (days === 30) {
      return '1 tháng';
    } else if (days < 90) {
      const months = Math.floor(days / 30);
      return `${months} tháng`;
    } else if (days === 90) {
      return '3 tháng';
    } else {
      const months = Math.floor(days / 30);
      return `${months} tháng`;
    }
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {Package} Package instance
   */
  static fromAPI(data) {
    return new Package(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<Package>} Array of Package instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => Package.fromAPI(data));
  }
}

export default Package;

