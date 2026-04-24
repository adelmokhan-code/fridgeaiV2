import { describe, it, expect } from "vitest";

describe("OpenAI API Key Validation", () => {
  it("should have OPENAI_API_KEY environment variable set", () => {
    const apiKey = process.env.OPENAI_API_KEY;
    expect(apiKey).toBeDefined();
    expect(apiKey).toBeTruthy();
    expect(apiKey).toMatch(/^sk-/);
  });

  it("should be able to call OpenAI API with the key", async () => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn("OPENAI_API_KEY not set, skipping API test");
      return;
    }

    try {
      const response = await fetch("https://api.openai.com/v1/models", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });

      expect(response.status).toBe(200);
      const data = (await response.json()) as { data?: unknown[] };
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
    } catch (error) {
      console.error("OpenAI API test failed:", error);
      throw error;
    }
  });
});
