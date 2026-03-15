/**
 * Client Model
 * Represents a client/member
 */
export class Client {
  constructor(data = {}) {
    this.id = data.id || null;
    this.fullName = data.full_name || data.fullName || '';
    this.phone = data.phone || '';
    this.email = data.email || '';
    this.gender = data.gender || null; // 'male' | 'female'
    this.birthDate = data.birth_date || data.birthDate || null;
    this.avatar = data.avatar || null;
    this.height = data.height || null;
    this.weight = data.weight || null;
    this.bodyFat = data.body_fat || data.bodyFat || null;
    this.assignedPtId = data.assigned_pt_id || data.assignedPtId || null;
    this.assignedPt = data.assigned_pt || data.assignedPt || null;
    this.createdAt = data.created_at || data.createdAt || null;
    this.updatedAt = data.updated_at || data.updatedAt || null;
  }

  /**
   * Get formatted birth date
   * @returns {string} Formatted date
   */
  getFormattedBirthDate() {
    if (!this.birthDate) return '-';
    return new Date(this.birthDate).toLocaleDateString('vi-VN');
  }

  /**
   * Get age from birth date
   * @returns {number|null} Age in years
   */
  getAge() {
    if (!this.birthDate) return null;
    const today = new Date();
    const birth = new Date(this.birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  /**
   * Get gender text
   * @returns {string} Gender text
   */
  getGenderText() {
    if (!this.gender) return '-';
    return this.gender === 'male' ? 'Nam' : 'Nữ';
  }

  /**
   * Get assigned PT name
   * @returns {string} PT name or '-'
   */
  getAssignedPtName() {
    if (!this.assignedPt) return '-';
    return this.assignedPt.full_name || '-';
  }

  /**
   * Check if client has assigned PT
   * @returns {boolean}
   */
  hasAssignedPt() {
    return this.assignedPt !== null && this.assignedPtId !== null;
  }

  /**
   * Get formatted created date
   * @returns {string} Formatted date
   */
  getFormattedCreatedDate() {
    if (!this.createdAt) return '-';
    return new Date(this.createdAt).toLocaleDateString('vi-VN');
  }

  /**
   * Get BMI
   * @returns {number|null} BMI value
   */
  getBMI() {
    if (!this.height || !this.weight) return null;
    const heightInMeters = this.height / 100;
    return (this.weight / (heightInMeters * heightInMeters)).toFixed(1);
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {Client} Client instance
   */
  static fromAPI(data) {
    return new Client(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<Client>} Array of Client instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => Client.fromAPI(data));
  }
}

export default Client;

