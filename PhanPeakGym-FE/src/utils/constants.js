/**
 * Application Constants
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  TIMEOUT: 30000, // 30 seconds
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  TOKEN_TYPE: 'token_type',
  EXPIRES_IN: 'expires_in',
};

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
  },
  EXERCISES: {
    LIST: '/exercises',
    DETAIL: (id) => `/exercises/${id}`,
    CREATE: '/exercises',
    UPDATE: (id) => `/exercises/${id}`,
    DELETE: (id) => `/exercises/${id}`,
    CATEGORIES: '/exercises/categories',
    MUSCLE_GROUPS: '/exercises/muscle-groups',
    // Image management endpoints
    ADD_IMAGES: (id) => `/exercises/${id}/images/add`,
    DELETE_IMAGE: (id, url) => `/exercises/${id}/images/${encodeURIComponent(url)}`,
    DELETE_ALL_IMAGES: (id) => `/exercises/${id}/images`,
    REORDER_IMAGES: (id) => `/exercises/${id}/images/reorder`,
  },
  PACKAGES: {
    LIST: '/packages',
    DETAIL: (id) => `/packages/${id}`,
    CREATE: '/packages',
    UPDATE: (id) => `/packages/${id}`,
    DELETE: (id) => `/packages/${id}`,
  },
  CONTRACTS: {
    LIST: '/contracts',
    DETAIL: (id) => `/contracts/${id}`,
    CREATE: '/contracts',
    UPDATE: (id) => `/contracts/${id}`,
    DELETE: (id) => `/contracts/${id}`,
    CLIENT_CONTRACTS: (clientId) => `/contracts/client/${clientId}`,
    CREATE_PAYMENT: (id) => `/contracts/${id}/payments`,
    UPDATE_PAYMENT: (contractId, paymentId) => `/contracts/${contractId}/payments/${paymentId}`,
  },
  CLIENTS: {
    LIST: '/clients',
    DETAIL: (id) => `/clients/${id}`,
    CREATE: '/clients',
    UPDATE: (id) => `/clients/${id}`,
    DELETE: (id) => `/clients/${id}`,
    UPDATE_AVATAR: (id) => `/clients/${id}/avatar`,
  },
  TRAINING_PROGRAMS: {
    LIST: '/training-programs',
    CREATE: '/training-programs',
    PROGRAM_DETAIL: (id) => `/training-programs/${id}`,
    PROGRAM_SECTIONS_WITH_ITEMS: (programId) => `/training-programs/${programId}/sections-with-items`,
    UPDATE_PROGRAM_SECTION_WITH_ITEMS: (programId, sectionId) => `/training-programs/${programId}/sections-with-items/${sectionId}`,
    TEMPLATES: '/training-programs/templates',
    TEMPLATE_DETAIL: (id) => `/training-programs/templates/${id}`,
    TEMPLATE_CREATE: '/training-programs/templates',
    TEMPLATE_UPDATE: (id) => `/training-programs/templates/${id}`,
    TEMPLATE_DELETE: (id) => `/training-programs/templates/${id}`,
    TEMPLATE_CLONE: (templateId) => `/training-programs/templates/${templateId}/clone`,
    SECTION_WITH_ITEMS: (templateId) => `/training-programs/templates/${templateId}/sections-with-items`,
    UPDATE_SECTION_WITH_ITEMS: (templateId, sectionId) => `/training-programs/templates/${templateId}/sections-with-items/${sectionId}`,
  },
  MAIL: {
    SEND_TRAINING_PROGRAM: '/mail/training-program/send',
    SEND_MEAL_PLAN: '/mail/meal-plan/send',
  },
  CHECKINS: {
    LIST: '/checkins',
    DETAIL: (id) => `/checkins/${id}`,
    CREATE: '/checkins',
    UPDATE: (id) => `/checkins/${id}`,
    DELETE: (id) => `/checkins/${id}`,
    CLIENT_CHECKINS: (clientId) => `/checkins/client/${clientId}`,
  },
  MEAL_PLANS: {
    LIST: '/meal-plans',
    DETAIL: (id) => `/meal-plans/${id}`,
    CREATE: '/meal-plans',
    UPDATE: (id) => `/meal-plans/${id}`,
    DELETE: (id) => `/meal-plans/${id}`,
    CLIENT_MEAL_PLANS: (clientId) => `/meal-plans/client/${clientId}`,
    ADD_ITEMS_BULK: (id) => `/meal-plans/${id}/items/bulk`,
    UPDATE_ITEMS_BULK: (id) => `/meal-plans/${id}/items/bulk`,
  },
  DASHBOARD: {
    OVERVIEW: '/dashboard/overview',
    REVENUE: '/dashboard/revenue',
  },
};

// Response Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

