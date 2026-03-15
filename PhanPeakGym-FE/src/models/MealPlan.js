/**
 * MealPlan Model
 * Represents a meal plan for a client
 */
export class MealPlan {
  constructor(data = {}) {
    this.id = data.id || null;
    this.clientId = data.client_id || data.clientId || null;
    this.createdBy = data.created_by || data.createdBy || null;
    this.week = data.week || 1;
    this.description = data.description || '';
    this.createdAt = data.created_at || data.createdAt || null;
    this.client = data.client || null;
    this.createdByUser = data.created_by_user || data.createdByUser || null;
    this.items = data.items ? data.items.map(item => new MealItem(item)) : [];
  }

  /**
   * Get client name
   * @returns {string}
   */
  getClientName() {
    return this.client?.full_name || 'Unknown';
  }

  /**
   * Get creator name
   * @returns {string}
   */
  getCreatorName() {
    return this.createdByUser?.full_name || 'Unknown';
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
   * Get total meals count
   * @returns {number}
   */
  getTotalMealsCount() {
    return this.items.length;
  }

  /**
   * Get total calories
   * @returns {number}
   */
  getTotalCalories() {
    return this.items.reduce((sum, item) => sum + (item.calories || 0), 0);
  }

  /**
   * Get total protein
   * @returns {number}
   */
  getTotalProtein() {
    return this.items.reduce((sum, item) => sum + (item.protein || 0), 0);
  }

  /**
   * Get meals by day
   * @returns {Object} Grouped by day_of_week
   */
  getMealsByDay() {
    const grouped = {};
    this.items.forEach(item => {
      if (!grouped[item.dayOfWeek]) {
        grouped[item.dayOfWeek] = [];
      }
      grouped[item.dayOfWeek].push(item);
    });
    return grouped;
  }

  /**
   * Get days count (unique days)
   * @returns {number}
   */
  getDaysCount() {
    const uniqueDays = new Set(this.items.map(item => item.dayOfWeek));
    return uniqueDays.size;
  }

  /**
   * Create from API response
   * @param {Object} data - API response data
   * @returns {MealPlan}
   */
  static fromAPI(data) {
    return new MealPlan(data);
  }

  /**
   * Create array from API response
   * @param {Array} dataArray - Array of API response data
   * @returns {Array<MealPlan>}
   */
  static fromAPIArray(dataArray) {
    if (!Array.isArray(dataArray)) return [];
    return dataArray.map(data => MealPlan.fromAPI(data));
  }
}

/**
 * MealItem Model
 * Represents a meal item within a meal plan
 */
export class MealItem {
  constructor(data = {}) {
    this.id = data.id || null;
    this.mealPlanId = data.meal_plan_id || data.mealPlanId || null;
    this.dayOfWeek = data.day_of_week || data.dayOfWeek || null;
    this.mealType = data.meal_type || data.mealType || null;
    this.name = data.name || '';
    this.time = data.time || null;
    this.calories = data.calories || 0;
    this.protein = data.protein || 0;
    this.carbs = data.carbs || 0;
    this.fat = data.fat || 0;
    this.sodium = data.sodium || 0;
    this.serving = data.serving || null;
    this.image = data.image || null;
    this.note = data.note || '';
  }

  /**
   * Get meal type label
   * @returns {string}
   */
  getMealTypeLabel() {
    const labels = {
      breakfast: 'Bữa sáng',
      lunch: 'Bữa trưa',
      dinner: 'Bữa tối',
      snack: 'Bữa phụ',
    };
    return labels[this.mealType] || this.mealType;
  }

  /**
   * Get day of week label
   * @returns {string}
   */
  getDayOfWeekLabel() {
    const labels = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };
    return labels[this.dayOfWeek] || this.dayOfWeek;
  }

  /**
   * Get formatted time
   * @returns {string}
   */
  getFormattedTime() {
    if (!this.time) return '-';
    return this.time;
  }

  /**
   * Get total macros text
   * @returns {string}
   */
  getMacrosText() {
    return `P: ${this.protein}g | C: ${this.carbs}g | F: ${this.fat}g | Na: ${this.sodium}mg`;
  }

  /**
   * Get formatted sodium
   * @returns {string}
   */
  getFormattedSodium() {
    if (!this.sodium) return '0mg';
    return `${this.sodium}mg`;
  }
}

export default MealPlan;
