// Central API configuration for Team2ate frontend
// Uses environment variable in production, falls back to localhost in development
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default API_BASE;
