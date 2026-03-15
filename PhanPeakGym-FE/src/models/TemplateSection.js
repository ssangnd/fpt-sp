import TemplateItem from './TemplateItem';

/**
 * Template Section Model
 * Represents a section (day) in a training program template
 */
export class TemplateSection {
  constructor(data = {}) {
    this.id = data.id || null;
    this.templateId = data.template_id || data.templateId || null;
    this.sectionName = data.section_name || data.sectionName || '';
    this.dayOfWeek = data.day_of_week || data.dayOfWeek || '';
    this.sectionOrder = data.section_order || data.sectionOrder || 0;
    this.createdAt = data.created_at || data.createdAt || null;
    this.items = TemplateItem.fromAPIArray(data.items || []);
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
   * @returns {TemplateSection} TemplateSection instance
   */
  static fromAPI(data) {
    return new TemplateSection(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<TemplateSection>} Array of TemplateSection instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => TemplateSection.fromAPI(data));
  }
}

export default TemplateSection;

