import { useEffect } from 'react';

/**
 * Custom hook to set document title
 * @param {string} title - The title to set
 */
export const useDocumentTitle = (title) => {
  useEffect(() => {
    const originalTitle = document.title;
    document.title = title ? `${title} - PHAN PEAK GYM` : 'PHAN PEAK GYM';
    
    return () => {
      document.title = originalTitle;
    };
  }, [title]);
};

export default useDocumentTitle;
