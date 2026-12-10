
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_URL = (
    configuredApiUrl ||
    (import.meta.env.DEV
        ? "http://localhost:5000"
        : "https://delivery-system-343r.onrender.com")
).replace(/\/+$/, "");
