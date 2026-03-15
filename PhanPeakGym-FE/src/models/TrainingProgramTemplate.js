import TemplateSection from './TemplateSection';

/**
 * Training Program Template Model
 * Represents a training program template
 */
export class TrainingProgramTemplate {
  constructor(data = {}) {
    this.id = data.id || null;
    this.name = data.name || '';
    this.description = data.description || '';
    this.week = data.week || 0;
    this.createdBy = data.created_by || data.createdBy || null;
    this.isActive = data.is_active !== undefined ? data.is_active : true;
    this.createdAt = data.created_at || data.createdAt || null;
    this.updatedAt = data.updated_at || data.updatedAt || null;
    
    // Related objects
    this.createdByUser = data.created_by_user || data.createdByUser || null;
    this.sections = TemplateSection.fromAPIArray(data.sections || []);
  }

  /**
   * Get formatted created date
   * @returns {string}
   */
  getFormattedCreatedDate() {
    if (!this.createdAt) return '-';
    return new Date(this.createdAt).toLocaleDateString('vi-VN');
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
   * Get total number of exercises across all sections
   * @returns {number}
   */
  getTotalExerciseCount() {
    return this.sections.reduce((total, section) => total + section.getExerciseCount(), 0);
  }

  /**
   * Get number of sections (days)
   * @returns {number}
   */
  getSectionCount() {
    return this.sections.length;
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {TrainingProgramTemplate} TrainingProgramTemplate instance
   */
  static fromAPI(data) {
    return new TrainingProgramTemplate(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<TrainingProgramTemplate>} Array of TrainingProgramTemplate instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => TrainingProgramTemplate.fromAPI(data));
  }
}

export default TrainingProgramTemplate;

