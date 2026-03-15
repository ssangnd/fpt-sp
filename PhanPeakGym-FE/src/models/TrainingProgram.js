import Client from './Client';
import ProgramSection from './ProgramSection';

/**
 * Training Program Model
 * Represents a training program assigned to a client
 */
export class TrainingProgram {
  constructor(data = {}) {
    this.id = data.id || null;
    this.clientId = data.client_id || data.clientId || null;
    this.createdBy = data.created_by || data.createdBy || null;
    this.templateId = data.template_id || data.templateId || null;
    this.week = data.week || 0;
    this.description = data.description || '';
    this.createdAt = data.created_at || data.createdAt || null;
    this.updatedAt = data.updated_at || data.updatedAt || null;
    
    // Related objects
    this.client = data.client ? Client.fromAPI(data.client) : null;
    this.createdByUser = data.created_by_user || data.createdByUser || null;
    this.sections = ProgramSection.fromAPIArray(data.sections || []);
  }

  /**
   * Get formatted created date
   * @returns {string}
   */
  getFormattedCreatedDate() {
    if (!this.createdAt) return '-';
    return new Date(this.createdAt).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }

  /**
   * Get creator name
   * @returns {string}
   */
  getCreatorName() {
    if (!this.createdByUser) return '-';
    return this.createdByUser.full_name || '-';
  }

  /**
   * Get client name
   * @returns {string}
   */
  getClientName() {
    if (!this.client) return '-';
    return this.client.fullName || '-';
  }

  /**
   * Get total number of exercises across all sections
   * @returns {number}
   */
  getTotalExerciseCount() {
    return this.sections.reduce((total, section) => total + section.getExerciseCount(), 0);
  }

  /**
   * Get number of sections
   * @returns {number}
   */
  getSectionCount() {
    return this.sections.length;
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {TrainingProgram} TrainingProgram instance
   */
  static fromAPI(data) {
    return new TrainingProgram(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<TrainingProgram>} Array of TrainingProgram instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => TrainingProgram.fromAPI(data));
  }
}

export default TrainingProgram;

