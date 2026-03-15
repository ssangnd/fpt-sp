/**
 * Category Model
 * Represents an exercise category
 */
export class Category {
  constructor(data = {}) {
    this.id = data.id || null;
    this.code = data.code || '';
    this.name = data.name || {}; // { en: string, vi: string }
    this.icon = data.icon || null;
    this.createdAt = data.created_at || null;
    this.updatedAt = data.updated_at || null;
  }

  /**
   * Get localized name
   * @param {string} lang - Language code (default: 'vi')
   * @returns {string} Localized name
   */
  getName(lang = 'vi') {
    return this.name[lang] || this.name.en || this.name.vi || '';
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {Category} Category instance
   */
  static fromAPI(data) {
    return new Category(data);
  }
}

export default Category;

