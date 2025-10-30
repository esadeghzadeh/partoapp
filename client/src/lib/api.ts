/**
 * API utility for making requests to the backend
 */

// Get the API base URL
export function getApiUrl(): string {
  // Check if running in WordPress environment
  if (typeof window !== 'undefined' && (window as any).PARTO_CONFIG?.apiUrl) {
    return (window as any).PARTO_CONFIG.apiUrl;
  }
  
  // For standalone React app, use /api/ prefix
  return '/api/';
}

// Helper function for API requests
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const apiUrl = getApiUrl();
  const url = `${apiUrl}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  return response;
}
