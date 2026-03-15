import Exercise from './Exercise';

/**
 * Template Item Model
 * Represents an exercise item in a training program template section
 */
export class TemplateItem {
  constructor(data = {}) {
    this.id = data.id || null;
    this.templateSectionId = data.template_section_id || data.templateSectionId || null;
    this.exerciseId = data.exercise_id || data.exerciseId || null;
    this.order = data.order || 0;
    this.sets = data.sets || 0;
    this.reps = data.reps || '';
    this.rpe = data.rpe || null;
    this.rir = data.rir || null;
    this.tempo = data.tempo || '';
    this.note = data.note || null;
    this.restSeconds = data.rest_seconds || data.restSeconds || 0;
    this.exercise = data.exercise ? Exercise.fromAPI(data.exercise) : null;
  }

  /**
   * Get formatted reps text
   * @returns {string}
   */
  getRepsText() {
    return this.reps || '-';
  }

  /**
   * Get formatted tempo text
   * @returns {string}
   */
  getTempoText() {
    return this.tempo || '-';
  }

  /**
   * Get formatted rest time
   * @returns {string}
   */
  getRestTimeText() {
    if (!this.restSeconds) return '-';
    if (this.restSeconds < 60) {
      return `${this.restSeconds}s`;
    }
    const minutes = Math.floor(this.restSeconds / 60);
    const seconds = this.restSeconds % 60;
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {TemplateItem} TemplateItem instance
   */
  static fromAPI(data) {
    return new TemplateItem(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<TemplateItem>} Array of TemplateItem instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => TemplateItem.fromAPI(data));
  }
}

export default TemplateItem;

