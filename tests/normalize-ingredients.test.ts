import { describe, expect, it } from "vitest";
import { normalizeIngredients } from "../lib/normalize-ingredients";

describe("normalizeIngredients", () => {
  it("should handle array input directly", () => {
    const input = ["eggs", "milk", "cheese"];
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should parse JSON array string", () => {
    const input = '["eggs", "milk", "cheese"]';
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should parse comma-separated string", () => {
    const input = "eggs, milk, cheese";
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should handle comma-separated string with extra spaces", () => {
    const input = "  eggs  ,  milk  ,  cheese  ";
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should convert to lowercase", () => {
    const input = "EGGS, Milk, ChEeSe";
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });

  it("should handle empty string", () => {
    const input = "";
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should handle null", () => {
    const input = null;
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should handle undefined", () => {
    const input = undefined;
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([]);
  });

  it("should handle object (invalid type)", () => {
    const input = { ingredients: ["eggs"] };
    const result = normalizeIngredients(input);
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
      const result = normalizeIngredients(testCase);
      expect(Array.isArray(result)).toBe(true);
      // This should never throw "map is not a function"
      expect(() => result.map((item) => item.toUpperCase())).not.toThrow();
    });
  });

  it("should handle single ingredient", () => {
    const input = "eggs";
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs"]);
  });

  it("should filter out empty strings from comma-separated list", () => {
    const input = "eggs, , milk, , cheese";
    const result = normalizeIngredients(input);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual(["eggs", "milk", "cheese"]);
  });
});
