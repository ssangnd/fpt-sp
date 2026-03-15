/**
 * Language Utility
 * Handles language-related operations
 */

// Default language
const DEFAULT_LANG = 'vi';

// Supported languages
export const SUPPORTED_LANGUAGES = {
  VI: 'vi',
  EN: 'en',
};

/**
 * Get current language from localStorage or default
 * @returns {string} Current language code
 */
export const getCurrentLanguage = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('app_language');
    if (stored && Object.values(SUPPORTED_LANGUAGES).includes(stored)) {
      return stored;
    }
  }
  return DEFAULT_LANG;
};

/**
 * Set current language
 * @param {string} lang - Language code
 */
export const setCurrentLanguage = (lang) => {
  if (typeof window !== 'undefined' && Object.values(SUPPORTED_LANGUAGES).includes(lang)) {
    localStorage.setItem('app_language', lang);
  }
};

/**
 * Get localized value from object
 * @param {Object} obj - Object with language keys { en: string, vi: string }
 * @param {string} lang - Language code (optional, uses current language if not provided)
 * @param {string} fallback - Fallback value if not found
 * @returns {string} Localized value
 */
export const getLocalized = (obj, lang = null, fallback = '') => {
  if (!obj || typeof obj !== 'object') return fallback;
  
  const currentLang = lang || getCurrentLanguage();
  
  // Try current language first
  if (obj[currentLang]) return obj[currentLang];
  
  // Try default language
  if (obj[DEFAULT_LANG]) return obj[DEFAULT_LANG];
  
  // Try English
  if (obj[SUPPORTED_LANGUAGES.EN]) return obj[SUPPORTED_LANGUAGES.EN];
  
  // Try any available value
  const values = Object.values(obj);
  if (values.length > 0 && typeof values[0] === 'string') {
    return values[0];
  }
  
  return fallback;
};

export default {
  getCurrentLanguage,
  setCurrentLanguage,
  getLocalized,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANG,
};

