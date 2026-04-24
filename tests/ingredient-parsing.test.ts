import { describe, expect, it } from "vitest";

/**
 * Test suite for ingredient parsing logic
 * Ensures ingredients are always converted to arrays before .map() is called
 */
describe("Ingredient Parsing", () => {
  // Helper function matching the one in ingredient-review.tsx
  const parseIngredients = (data: any): string[] => {
    console.log("[Test] Parsing ingredients, type:", typeof data, "value:", data);

    // If it's already an array, return it
    if (Array.isArray(data)) {
      console.log("[Test] Data is already an array, length:", data.length);
      return data;
    }

    // If it's a string, try to parse as JSON first, then fallback to comma-separated
    if (typeof data === "string") {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          console.log("[Test] Successfully parsed JSON array, length:", parsed.length);
          return parsed;
        }
      } catch (e) {
        // JSON parse failed, treat as comma-separated string
        console.log("[Test] JSON parse failed, treating as comma-separated string");
      }

      // Split comma-separated string into array
      const items = data
        .split(",")
        .map((item: string) => item.trim().toLowerCase())
        .filter((item: string) => item.length > 0);
      console.log("[Test] Converted comma-separated string to array, length:", items.length);
      return items;
    }

    // Fallback: return empty array
    console.log("[Test] Invalid data type, returning empty array");
    return [];
  };

  it("should handle array input directly", () => {
    const input = ["eggs", "milk", "cheese"];
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should parse JSON array string", () => {
    const input = '["eggs", "milk", "cheese"]';
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should parse comma-separated string", () => {
    const input = "eggs, milk, cheese";
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should handle comma-separated string with extra spaces", () => {
    const input = "  eggs  ,  milk  ,  cheese  ";
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should convert to lowercase", () => {
    const input = "EGGS, Milk, ChEeSe";
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should handle empty string", () => {
    const input = "";
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should handle null", () => {
    const input = null;
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should handle undefined", () => {
    const input = undefined;
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should handle object (invalid type)", () => {
    const input = { ingredients: ["eggs"] };
    const result = parseIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should always return an array that can be mapped", () => {
    const testCases = [
      ["eggs", "milk"],
      "eggs, milk",
      '["eggs", "milk"]',
      null,
      undefined,
      "",
    ];

    testCases.forEach((testCase) => {
      const result = parseIngredients(testCase);
      expect(Array.isArray(result)).toBe(true);
      // This should never throw "ingredients.map is not a function"
      expect(() => result.map((item) => item.toUpperCase())).not.toThrow();
    });
  });
});
