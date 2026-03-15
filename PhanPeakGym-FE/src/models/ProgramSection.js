import ProgramItem from './ProgramItem';

/**
 * Program Section Model
 * Represents a section (day) in a training program
 */
export class ProgramSection {
  constructor(data = {}) {
    this.id = data.id || null;
    this.programId = data.program_id || data.programId || null;
    this.sectionName = data.section_name || data.sectionName || '';
    this.dayOfWeek = data.day_of_week || data.dayOfWeek || '';
    this.sectionOrder = data.section_order || data.sectionOrder || 0;
    this.createdAt = data.created_at || data.createdAt || null;
    this.items = ProgramItem.fromAPIArray(data.items || []);
  }

  /**
   * Get day of week text in Vietnamese
   * @returns {string}
   */
  getDayOfWeekText() {
    const dayMap = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };
    return dayMap[this.dayOfWeek] || this.dayOfWeek;
  }

  /**
   * Get number of exercises in this section
   * @returns {number}
   */
  getExerciseCount() {
    return this.items.length;
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {ProgramSection} ProgramSection instance
   */
  static fromAPI(data) {
    return new ProgramSection(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<ProgramSection>} Array of ProgramSection instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => ProgramSection.fromAPI(data));
  }
}

export default ProgramSection;

