import Category from './Category';
import MuscleGroup from './MuscleGroup';

/**
 * Exercise Model
 * Represents an exercise in the system
 */
export class Exercise {
  constructor(data = {}) {
    this.id = data.id || null;
    this.name = data.name || {}; // { en: string, vi: string }
    this.nameText = data.name_text || ''; // Pre-translated text from API
    this.categoryId = data.category_id || null;
    this.difficulty = data.difficulty || '';
    this.image = data.image || null; // Legacy single image field
    this.images = data.images || null; // Array of {url: string, order: number, caption?: string} or null
    this.video = data.video || null;
    this.description = data.description || {}; // { en: string, vi: string }
    this.descriptionText = data.description_text || ''; // Pre-translated text from API
    this.createdAt = data.created_at || null;
    this.updatedAt = data.updated_at || null;

    // Related objects
    this.category = data.category ? Category.fromAPI(data.category) : null;
    this.categoryName = data.category_name || '';
    this.exerciseMuscleGroups = data.exercise_muscle_groups || [];
    this.muscleGroups = (data.muscle_groups || []).map(mg => MuscleGroup.fromAPI(mg));
    this.muscleGroupsText = data.muscle_groups_text || [];
  }

  /**
   * Get localized name
   * @param {string} lang - Language code (default: 'vi')
   * @returns {string} Localized name
   */
  getName(lang = 'vi') {
    if (this.nameText) return this.nameText; // Use pre-translated text if available
    return this.name[lang] || this.name.en || this.name.vi || '';
  }

  /**
   * Get localized description
   * @param {string} lang - Language code (default: 'vi')
   * @returns {string} Localized description
   */
  getDescription(lang = 'vi') {
    if (this.descriptionText) return this.descriptionText; // Use pre-translated text if available
    return this.description[lang] || this.description.en || this.description.vi || '';
  }

  /**
   * Get category name
   * @param {string} lang - Language code (default: 'vi')
   * @returns {string} Category name
   */
  getCategoryName(lang = 'vi') {
    if (this.categoryName) return this.categoryName; // Use pre-translated text if available
    return this.category ? this.category.getName(lang) : '';
  }

  /**
   * Get muscle groups as array of names
   * @param {string} lang - Language code (default: 'vi')
   * @returns {Array<string>} Array of muscle group names
   */
  getMuscleGroupNames(lang = 'vi') {
    if (this.muscleGroupsText && this.muscleGroupsText.length > 0) {
      return this.muscleGroupsText.map(mg => mg.name || '');
    }
    return this.muscleGroups.map(mg => mg.getName(lang));
  }

  /**
   * Get primary muscle groups
   * @param {string} lang - Language code (default: 'vi')
   * @returns {Array<string>} Array of primary muscle group names
   */
  getPrimaryMuscleGroups(lang = 'vi') {
    if (this.muscleGroupsText && this.muscleGroupsText.length > 0) {
      return this.muscleGroupsText
        .filter(mg => mg.is_primary)
        .map(mg => mg.name || '');
    }
    // Fallback to exercise_muscle_groups if available
    return this.exerciseMuscleGroups
      .filter(emg => emg.is_primary)
      .map(emg => emg.muscle_group ? MuscleGroup.fromAPI(emg.muscle_group).getName(lang) : '')
      .filter(name => name);
  }

  /**
   * Get difficulty display text
   * @returns {string} Difficulty in Vietnamese
   */
  getDifficultyText() {
    const difficultyMap = {
      beginner: 'Dễ',
      intermediate: 'Trung bình',
      advanced: 'Khó',
    };
    return difficultyMap[this.difficulty] || this.difficulty;
  }

  /**
   * Get images array
   * @returns {Array|null} Array of image objects or null
   */
  getImages() {
    return this.images;
  }

  /**
   * Get first image URL (for backward compatibility)
   * @returns {string|null} First image URL or null
   */
  getFirstImageUrl() {
    if (this.images && Array.isArray(this.images) && this.images.length > 0) {
      return this.images[0].url;
    }
    return this.image; // Fallback to legacy image field
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {Exercise} Exercise instance
   */
  static fromAPI(data) {
    return new Exercise(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<Exercise>} Array of Exercise instances
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => Exercise.fromAPI(data));
  }
}

export default Exercise;

