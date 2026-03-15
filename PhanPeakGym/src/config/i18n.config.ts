import { I18nOptions } from 'nestjs-i18n';
import { join } from 'path';

/**
 * i18n Configuration
 * Cấu hình đa ngôn ngữ cho ứng dụng
 */
export const i18nConfig: I18nOptions = {
  fallbackLanguage: 'en',
  loaderOptions: {
    path: join(process.cwd(), 'src/i18n/'),
    watch: process.env.NODE_ENV !== 'production', // Auto-reload translations in development
  },
};

