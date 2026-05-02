export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

/**
 * Fetch all receipts from the Django API.
 * @returns {Promise<Array>} Array of Receipt objects
 * @throws {Error} For non-2xx HTTP responses or network failures
 */
export async function fetchReceipts() {
  const response = await fetch(`${BASE_URL}/api/receipts/list/`);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}
