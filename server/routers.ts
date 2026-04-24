import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeOpenAI } from "./_core/openai";
import { storagePut } from "./storage";
import * as fs from "fs";
import * as path from "path";

// ─── AI Router ────────────────────────────────────────────────────────────────

const aiRouter = router({
  // Analyze a fridge/pantry photo and return detected ingredients
  analyzeImage: publicProcedure
    .input(
      z.object({
        photoUri: z.string(),
        mode: z.enum(["fridge", "pantry"]).default("fridge"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Upload the image to storage so LLM can access it via URL
        let imageUrl = input.photoUri;

        if (input.photoUri.startsWith("file://") || input.photoUri.startsWith("/")) {
          const filePath = input.photoUri.replace("file://", "");
          const fileBuffer = fs.readFileSync(filePath);
          const fileName = `scan-${Date.now()}.jpg`;
          const { url } = await storagePut(`scans/${fileName}`, fileBuffer, "image/jpeg");
          // Build absolute URL from relative storage path
          const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:3000";
          imageUrl = `${baseUrl}${url}`;
        }

        const systemPrompt =
          input.mode === "pantry"
            ? `You are a kitchen assistant that identifies pantry staples from photos. 
               Analyze the image and list all visible pantry items including spices, oils, condiments, dry goods, canned goods, etc.
               Return JSON with an "ingredients" array of strings (ingredient names only, lowercase).
               Be specific but concise. Return 5-20 items.`
            : `You are a kitchen assistant analyzing fridge photos.
               Return JSON with an "ingredients" array of strings (comma separated list of ingredients, nothing else, lowercase).`;

        const response = await invokeOpenAI({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: [
                { type: "text", text: input.mode === "pantry" ? "Identify all pantry items visible in this image." : "Look at this fridge photo carefully. List every single food item, ingredient, condiment, drink, and produce you can see. Be specific and thorough. Return only a comma separated list of ingredients, nothing else." },
                { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
              ],
            },
          ],
          response_format: { type: "json_object" },
        });

        const content = response.choices[0]?.message?.content ?? "{}";
        const parsed = JSON.parse(content);
        return { ingredients: parsed.ingredients ?? [] };
      } catch (err) {
        console.error("analyzeImage error:", err);
        // Return fallback mock data so the flow doesn't break
        if (input.mode === "pantry") {
          return { ingredients: ["olive oil", "garlic", "pasta", "salt", "pepper", "paprika"] };
        }
        return { ingredients: ["eggs", "milk", "cheddar cheese", "butter", "onion", "chicken breast"] };
      }
    }),

  // Generate recipe recommendations from a list of ingredients
  generateRecipes: publicProcedure
    .input(
      z.object({
        fridgeIngredients: z.array(z.string()),
        pantryIngredients: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const allIngredients = [
          ...input.fridgeIngredients,
          ...(input.pantryIngredients ?? []),
        ];

        const pantrySet = new Set((input.pantryIngredients ?? []).map((i) => i.toLowerCase()));

        const systemPrompt = `You are a creative home cook. Given these ingredients, suggest 5 real recognizable recipes people actually cook. Never suggest generic bowls or random combinations. Think guacamole, fried rice, omelettes, quesadillas, stir fry, pasta. Sort by fastest to slowest cook time.

For each recipe return: name, cook time in minutes, difficulty (Easy/Medium/Hard), match percentage based on available ingredients, full ingredient list with quantities, numbered step by step instructions.

Return JSON with a "recipes" array. Each recipe object must have:
{
  "id": "unique-string",
  "name": "Recipe Name",
  "cookTime": 20,
  "difficulty": "Easy",
  "servings": 4,
  "imageQuery": "recipe name for photo search",
  "ingredients": [{"name": "ingredient", "quantity": "2 cups", "fromPantry": false}],
  "instructions": ["1. Step one...", "2. Step two..."],
  "matchPercent": 85
}`;

        const response = await invokeOpenAI({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `You are a creative home cook. Given these ingredients: ${input.fridgeIngredients.join(", ")} plus these pantry staples: ${(input.pantryIngredients ?? []).join(", ") || "none"}, suggest 5 real recognizable recipes people actually cook. Never suggest generic bowls or random combinations. Think guacamole, fried rice, omelettes, quesadillas, stir fry, pasta. Sort by fastest to slowest cook time. For each recipe return: name, cook time in minutes, difficulty (Easy/Medium/Hard), match percentage based on available ingredients, full ingredient list with quantities, numbered step by step instructions.`
            },
          ],
          response_format: { type: "json_object" },
        });

        const content = response.choices[0]?.message?.content ?? "{}";
        const parsed = JSON.parse(content);
        const recipes = (parsed.recipes ?? []).map((r: any) => {
          // Ensure imageQuery exists for photo lookup
          const imageQuery = r.imageQuery || r.name || "food";
          return {
            ...r,
            imageQuery,
            ingredients: (r.ingredients ?? []).map((ing: any) => ({
              ...ing,
              fromPantry: pantrySet.has((ing.name ?? "").toLowerCase()),
            })),
          };
        });

        // Sort by cook time (ascending)
        recipes.sort((a: any, b: any) => (a.cookTime ?? 0) - (b.cookTime ?? 0));

        // Ensure each recipe has a unique ID
        recipes.forEach((r: any, idx: number) => {
          if (!r.id) r.id = `recipe-${Date.now()}-${idx}`;
        });

        return { recipes: recipes.slice(0, 5) };
      } catch (err) {
        console.error("generateRecipes error:", err);
        console.error("Ingredients provided:", input.fridgeIngredients, input.pantryIngredients);
        // Return fallback recipes
        return {
          recipes: [
            {
              id: "fallback-1",
              name: "Classic Scrambled Eggs",
              cookTime: 10,
              difficulty: "Easy",
              servings: 2,
              imageQuery: "scrambled eggs",
              ingredients: [
                { name: "eggs", quantity: "3 large", fromPantry: false },
                { name: "butter", quantity: "1 tbsp", fromPantry: false },
                { name: "salt", quantity: "to taste", fromPantry: true },
              ],
              instructions: [
                "Crack eggs into a bowl and whisk until combined.",
                "Melt butter in a non-stick pan over medium-low heat.",
                "Pour in eggs and gently stir with a spatula.",
                "Remove from heat while slightly underdone — residual heat will finish cooking.",
                "Season with salt and serve immediately.",
              ],
              matchPercent: 95,
            },
            {
              id: "fallback-2",
              name: "Garlic Pasta",
              cookTime: 20,
              difficulty: "Easy",
              servings: 2,
              imageQuery: "garlic pasta",
              ingredients: [
                { name: "pasta", quantity: "200g", fromPantry: true },
                { name: "garlic", quantity: "4 cloves", fromPantry: false },
                { name: "olive oil", quantity: "3 tbsp", fromPantry: true },
                { name: "salt", quantity: "to taste", fromPantry: true },
              ],
              instructions: [
                "Cook pasta in salted boiling water until al dente.",
                "Thinly slice garlic cloves.",
                "Heat olive oil in a pan over medium heat, add garlic.",
                "Cook garlic until golden (2-3 min). Do not burn.",
                "Drain pasta, toss with garlic oil.",
                "Season with salt and serve.",
              ],
              matchPercent: 80,
            },
          ],
        };
      }
    }),
});

// ─── App Router ───────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  ai: aiRouter,
});

export type AppRouter = typeof appRouter;
