/**
 * YouTube Utility
 * Handles YouTube URL parsing and embedding
 */

/**
 * Extract YouTube video ID from various URL formats
 * @param {string} url - YouTube URL
 * @returns {string|null} Video ID or null
 */
export const extractYouTubeId = (url) => {
  if (!url) return null;

  // Remove whitespace
  url = url.trim();

  // Patterns for different YouTube URL formats
  const patterns = [
    // Standard: https://www.youtube.com/watch?v=VIDEO_ID
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    // Short: https://youtu.be/VIDEO_ID
    /youtu\.be\/([^&\n?#]+)/,
    // Embed: https://www.youtube.com/embed/VIDEO_ID
    /youtube\.com\/embed\/([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
};

/**
 * Check if URL is a valid YouTube URL
 * @param {string} url - URL to check
 * @returns {boolean} True if YouTube URL
 */
export const isYouTubeUrl = (url) => {
  if (!url) return false;
  return /(?:youtube\.com|youtu\.be)/.test(url);
};

/**
 * Get YouTube embed URL
 * @param {string} url - YouTube URL
 * @returns {string|null} Embed URL or null
 */
export const getYouTubeEmbedUrl = (url) => {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  return `https://www.youtube.com/embed/${videoId}`;
};

/**
 * Get YouTube thumbnail URL
 * @param {string} url - YouTube URL
 * @param {string} quality - Thumbnail quality: 'default', 'medium', 'high', 'maxres'
 * @returns {string|null} Thumbnail URL or null
 */
export const getYouTubeThumbnail = (url, quality = 'medium') => {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/${quality}default.jpg`;
};

export default {
  extractYouTubeId,
  isYouTubeUrl,
  getYouTubeEmbedUrl,
  getYouTubeThumbnail,
};

