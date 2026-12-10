const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

// In production, an empty value uses same-origin /api routes. Set VITE_API_URL
// when the frontend and API are hosted on separate domains.
export const API_URL = (
    configuredApiUrl || (import.meta.env.DEV ? "http://localhost:5000" : "")
).replace(/\/+$/, "");