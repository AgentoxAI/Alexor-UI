/**
 * API Configuration
 * 
 * Centralized API base URL configuration that uses environment variables.
 * - Development: http://127.0.0.1:5001
 * - Production: https://yourdomain.com
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001';

// Helper function to build API URLs
export const buildApiUrl = (path: string): string => {
    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${API_BASE_URL}${normalizedPath}`;
};

// Google OAuth Configuration
export const GOOGLE_OAUTH_CONFIG = {
    // Get redirect URI based on current window location
    getRedirectUri: (): string => {
        return `${window.location.origin}/auth`;
    },
};
