import Client from './Client';
import Package from './Package';

/**
 * Contract Model
 * Represents a contract between client and package
 */
export class Contract {
  constructor(data = {}) {
    this.id = data.id || null;
    this.clientId = data.client_id || data.clientId || null;
    this.packageId = data.package_id || data.packageId || null;
    this.startDate = data.start_date || data.startDate || null;
    this.endDate = data.end_date || data.endDate || null;
    this.totalPrice = data.total_price || data.totalPrice || '0.00';
    this.paymentStatus = data.payment_status || data.paymentStatus || 'pending'; // 'paid' | 'partial' | 'pending'
    this.paymentMethod = data.payment_method || data.paymentMethod || null; // 'cash' | 'card' | 'bank_transfer'
    this.createdBy = data.created_by || data.createdBy || null;
    this.note = data.note || null;
    this.createdAt = data.created_at || data.createdAt || null;
    this.updatedAt = data.updated_at || data.updatedAt || null;

    // Related objects
    this.client = data.client ? Client.fromAPI(data.client) : null;
    this.package = data.package ? Package.fromAPI(data.package) : null;
    this.createdByUser = data.created_by_user || null;
    this.payments = data.payments || [];
  }

  /**
   * Get formatted start date
   * @returns {string} Formatted date
   */
  getFormattedStartDate() {
    if (!this.startDate) return '-';
    return new Date(this.startDate).toLocaleDateString('vi-VN');
  }

  /**
   * Get formatted end date
   * @returns {string} Formatted date
   */
  getFormattedEndDate() {
    if (!this.endDate) return '-';
    return new Date(this.endDate).toLocaleDateString('vi-VN');
  }

  /**
   * Get formatted total price
   * @returns {string} Formatted price with VND currency
   */
  getFormattedTotalPrice() {
    const price = parseFloat(this.totalPrice) || 0;
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  }

  /**
   * Calculate payment status based on total paid amount and total price
   * @returns {string} 'paid' | 'partial' | 'pending'
   */
  calculatePaymentStatus() {
    const totalPrice = parseFloat(this.totalPrice) || 0;
    const totalPaid = this.getTotalPaidAmount();
    
    if (totalPrice === 0) {
      return 'pending'; // No price set, consider as pending
    }
    
    // Use small tolerance (0.01) to handle floating point precision issues
    // If totalPaid >= totalPrice (with tolerance), consider as fully paid
    // This handles cases where multiple payments sum up to exactly or more than totalPrice
    const tolerance = 0.01;
    
    if (totalPaid >= totalPrice - tolerance) {
      return 'paid'; // Fully paid (even if paid in multiple installments)
    } else if (totalPaid > tolerance) {
      return 'partial'; // Partially paid (has payments but not enough)
    } else {
      return 'pending'; // Not paid yet (no payments or amount too small)
    }
  }

  /**
   * Get payment status (use calculated if payment_status not provided or inconsistent)
   * @returns {string} 'paid' | 'partial' | 'pending'
   */
  getPaymentStatus() {
    // Always calculate based on actual payments to ensure accuracy
    // This handles cases where multiple payments sum up to totalPrice
    const calculated = this.calculatePaymentStatus();
    
    // If payment_status is provided from API, verify consistency
    if (this.paymentStatus && ['paid', 'partial', 'pending'].includes(this.paymentStatus)) {
      const totalPrice = parseFloat(this.totalPrice) || 0;
      const totalPaid = this.getTotalPaidAmount();
      const tolerance = 0.01;
      
      // If API says 'paid' but calculation shows otherwise (with tolerance), use calculated
      if (this.paymentStatus === 'paid' && totalPaid < totalPrice - tolerance) {
        return calculated;
      }
      // If API says 'pending' but there are significant payments, use calculated
      if (this.paymentStatus === 'pending' && totalPaid > tolerance) {
        return calculated;
      }
      // If API says 'partial' but actually fully paid, use calculated
      if (this.paymentStatus === 'partial' && totalPaid >= totalPrice - tolerance) {
        return calculated;
      }
      
      // If API status is consistent with calculation, use API status
      // Otherwise prefer calculated value for accuracy
      return calculated;
    }
    
    // If no payment_status from API, use calculated value
    return calculated;
  }

  /**
   * Get payment status text
   * @returns {string} Payment status in Vietnamese
   */
  getPaymentStatusText() {
    const status = this.getPaymentStatus();
    const statusMap = {
      paid: 'Đã thanh toán',
      partial: 'Thanh toán một phần',
      pending: 'Chưa thanh toán',
    };
    return statusMap[status] || status;
  }

  /**
   * Get payment status badge class
   * @returns {string} CSS class for badge
   */
  getPaymentStatusBadgeClass() {
    const status = this.getPaymentStatus();
    const classMap = {
      paid: 'status-paid',
      partial: 'status-partial',
      pending: 'status-pending',
    };
    return classMap[status] || 'status-pending';
  }

  /**
   * Get payment method text
   * @returns {string} Payment method in Vietnamese
   */
  getPaymentMethodText() {
    const methodMap = {
      cash: 'Tiền mặt',
      card: 'Thẻ',
      bank_transfer: 'Chuyển khoản',
    };
    return methodMap[this.paymentMethod] || this.paymentMethod;
  }

  /**
   * Calculate total paid amount
   * @returns {number} Total paid amount
   */
  getTotalPaidAmount() {
    if (!this.payments || this.payments.length === 0) return 0;
    return this.payments.reduce((sum, payment) => {
      return sum + (parseFloat(payment.amount) || 0);
    }, 0);
  }

  /**
   * Get formatted total paid amount
   * @returns {string} Formatted paid amount
   */
  getFormattedPaidAmount() {
    const amount = this.getTotalPaidAmount();
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }

  /**
   * Get remaining amount
   * @returns {number} Remaining amount to pay
   */
  getRemainingAmount() {
    const total = parseFloat(this.totalPrice) || 0;
    const paid = this.getTotalPaidAmount();
    return Math.max(0, total - paid);
  }

  /**
   * Get formatted remaining amount
   * @returns {string} Formatted remaining amount
   */
  getFormattedRemainingAmount() {
    const amount = this.getRemainingAmount();
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  }

  /**
   * Check if contract is active (not expired)
   * @returns {boolean} True if contract is active
   */
  isActive() {
    if (!this.endDate) return false;
    const today = new Date();
    const end = new Date(this.endDate);
    return end >= today;
  }

  /**
   * Get contract status
   * @returns {string} 'active' | 'expired'
   */
  getContractStatus() {
    return this.isActive() ? 'active' : 'expired';
  }

  /**
   * Get contract status text
   * @returns {string} Status text in Vietnamese
   */
  getContractStatusText() {
    return this.isActive() ? 'Đang hoạt động' : 'Đã hết hạn';
  }

  /**
   * Get client name
   * @returns {string} Client full name
   */
  getClientName() {
    return this.client ? this.client.fullName : '-';
  }

  /**
   * Get package name
   * @returns {string} Package name
   */
  getPackageName() {
    return this.package ? this.package.name : '-';
  }

  /**
   * Get creator name
   * @returns {string} Creator full name
   */
  getCreatorName() {
    return this.createdByUser?.full_name || '-';
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {Contract} Contract instance
   */
  static fromAPI(data) {
    return new Contract(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<Contract>} Array of Contract instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => Contract.fromAPI(data));
  }
}

export default Contract;

