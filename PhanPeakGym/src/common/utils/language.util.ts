import { MultiLanguageText } from '../../entities/exercise.entity';

/**
 * Get text in specific language from MultiLanguageText object
 * @param text MultiLanguageText object
 * @param lang Language code (default: 'en')
 * @returns Text in requested language or fallback to 'en'
 */
export function getTextByLanguage(
  text: MultiLanguageText | null | undefined,
  lang: string = 'en',
): string {
  if (!text) return '';
  return text[lang] || text.en || Object.values(text)[0] || '';
}

/**
 * Extract language from Accept-Language header
 * @param acceptLanguage Accept-Language header value
 * @returns Language code (default: 'en')
 */
export function extractLanguage(acceptLanguage?: string): string {
  if (!acceptLanguage) return 'en';

  // Parse Accept-Language header
  // Example: "en-US,en;q=0.9,vi;q=0.8"
  const languages = acceptLanguage
    .split(',')
    .map((lang) => {
      const [code, q = 'q=1'] = lang.trim().split(';');
      const quality = parseFloat(q.replace('q=', ''));
      return { code: code.split('-')[0].toLowerCase(), quality };
    })
    .sort((a, b) => b.quality - a.quality);

  // Return first language or default to 'en'
  return languages[0]?.code || 'en';
}

/**
 * Transform exercise object to include single language text
 * @param exercise Exercise entity
 * @param lang Language code
 * @returns Exercise with single language text fields
 */
export function transformExerciseToLanguage(exercise: any, lang: string = 'en') {
  return {
    ...exercise,
    name_text: getTextByLanguage(exercise.name, lang),
    muscle_group_text: getTextByLanguage(exercise.muscle_group, lang),
    description_text: getTextByLanguage(exercise.description, lang),
  };
}

