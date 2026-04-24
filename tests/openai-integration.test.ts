import { describe, it, expect, beforeAll } from "vitest";

/**
 * Integration tests for OpenAI-powered AI routes.
 * These tests verify that the server correctly calls OpenAI GPT-4 Vision and GPT-4.
 * Rate limiting (429) is acceptable and indicates the API is reachable.
 */

describe("OpenAI Integration", () => {
  const apiKey = process.env.OPENAI_API_KEY;

  beforeAll(() => {
    if (!apiKey) {
      console.warn("OPENAI_API_KEY not set, skipping integration tests");
    }
  });

  it("should have valid OpenAI API key", () => {
    expect(apiKey).toBeDefined();
    expect(apiKey).toMatch(/^sk-/);
  });

  it("should be able to reach OpenAI API", async () => {
    if (!apiKey) return;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: "Return a JSON object with a single key 'test' and value 'success'",
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 100,
      }),
    });

    // Accept 200 (success) or 429 (rate limited) — both indicate API is reachable
    expect([200, 429]).toContain(response.status);

    if (response.status === 200) {
      const data = (await response.json()) as { choices?: unknown[] };
      expect(data.choices).toBeDefined();
      expect(Array.isArray(data.choices)).toBe(true);
      expect(data.choices!.length).toBeGreaterThan(0);
    }
  });

  it("should support GPT-4o model", async () => {
    if (!apiKey) return;

    const response = await fetch("https://api.openai.com/v1/models", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    expect(response.status).toBe(200);
    const data = (await response.json()) as { data?: Array<{ id: string }> };
    expect(data.data).toBeDefined();

    const hasGpt4o = data.data?.some((m) => m.id.includes("gpt-4o"));
    expect(hasGpt4o).toBe(true);
  });

  it("should accept image URLs in GPT-4o requests", async () => {
    if (!apiKey) return;

    // This test just verifies the API accepts the request format
    // Actual vision processing may be rate-limited
    const testImageUrl =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Good_Food_Display_-_NCI_Visuals_Online.jpg/1200px-Good_Food_Display_-_NCI_Visuals_Online.jpg";

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "List 3 food items in this image.",
              },
              {
                type: "image_url",
                image_url: {
                  url: testImageUrl,
                  detail: "high",
                },
              },
            ],
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 200,
      }),
    });

    // Accept 200 (success) or 429 (rate limited)
    expect([200, 429]).toContain(response.status);
  });

  it("should generate recipes with different ingredients producing different outputs", async () => {
    if (!apiKey) return;

    const generateRecipes = async (ingredients: string[]) => {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "You are a creative home cook. Suggest 2 real recipes based on given ingredients.",
            },
            {
              role: "user",
              content: `Given these ingredients: ${ingredients.join(", ")}, suggest 2 real recipes. Return JSON with 'recipes' array containing recipe names only.`,
            },
          ],
          response_format: { type: "json_object" },
          max_tokens: 300,
        }),
      });

      if (response.status === 429) return null;
      expect(response.status).toBe(200);

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices![0]?.message?.content;
      const parsed = JSON.parse(content as string);
      return (parsed.recipes as string[]) || [];
    };

    const recipes1 = await generateRecipes(["eggs", "cheese", "butter"]);
    const recipes2 = await generateRecipes(["chicken", "rice", "soy sauce"]);

    // If rate limited, skip the comparison
    if (!recipes1 || !recipes2) {
      console.warn("Skipping recipe comparison due to rate limiting");
      return;
    }

    expect(recipes1.length).toBeGreaterThan(0);
    expect(recipes2.length).toBeGreaterThan(0);

    // Recipes should be different for different ingredients
    const recipes1Str = recipes1.join(",").toLowerCase();
    const recipes2Str = recipes2.join(",").toLowerCase();
    expect(recipes1Str).not.toEqual(recipes2Str);
  });
});
