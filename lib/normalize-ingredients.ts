/**
 * Normalize ingredients to always return an array.
 * Handles arrays, JSON strings, comma-separated strings, and invalid data.
 *
 * @param data - Can be an array, JSON string, comma-separated string, or any invalid type
 * @returns Always returns an array (empty if data is invalid)
 *
 * @example
 * normalizeIngredients(["eggs", "milk"]) // ["eggs", "milk"]
 * normalizeIngredients('["eggs", "milk"]') // ["eggs", "milk"]
 * normalizeIngredients("eggs, milk") // ["eggs", "milk"]
 * normalizeIngredients(null) // []
 * normalizeIngredients(undefined) // []
 */
export function normalizeIngredients(data: any): string[] {
  // If it's already an array, return it
  if (Array.isArray(data)) {
    return data;
  }

  // If it's a string, try to parse as JSON first, then fallback to comma-separated
  if (typeof data === "string") {
    // Try JSON parse first
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      // JSON parse failed, treat as comma-separated string
    }

    // Split comma-separated string into array
    const items = data
      .split(",")
      .map((item: string) => item.trim().toLowerCase())
      .filter((item: string) => item.length > 0);
    return items;
  }

  // Fallback: return empty array for any other type
  return [];
}
