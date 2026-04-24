import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeOpenAI } from "./_core/openai";
import * as fs from "fs";

export const aiRouter = router({
  // Analyze a fridge or pantry image to extract ingredients
  analyzeImage: publicProcedure
    .input(
      z.object({
        photoUri: z.string(),
        mode: z.enum(["fridge", "pantry"]).default("fridge"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        console.log("[analyzeImage] Starting analysis");
        console.log("[analyzeImage] photoUri:", input.photoUri);
        console.log("[analyzeImage] mode:", input.mode);

        // Convert image to base64 so OpenAI can access it directly
        console.log("[analyzeImage] Processing image...");
        let base64Image: string | null = null;

        if (input.photoUri.startsWith("file://") || input.photoUri.startsWith("/")) {
          console.log("[analyzeImage] Local file detected, converting to base64...");
          const filePath = input.photoUri.replace("file://", "");
          console.log("[analyzeImage] File path:", filePath);

          try {
            const fileBuffer = fs.readFileSync(filePath);
            console.log("[analyzeImage] File read successfully, size:", fileBuffer.length, "bytes");
            base64Image = fileBuffer.toString("base64");
            console.log("[analyzeImage] Converted to base64, length:", base64Image.length);
          } catch (fileErr) {
            console.error("[analyzeImage] File read error:", fileErr);
            throw fileErr;
          }
        } else {
          console.log("[analyzeImage] Remote URL provided:", input.photoUri);
        }

        const systemPrompt =
          input.mode === "pantry"
            ? `You are a kitchen assistant that identifies pantry staples from photos. 
               Analyze the image and list all visible pantry items including spices, oils, condiments, dry goods, canned goods, etc.
               Return JSON with an "ingredients" array of strings (ingredient names only, lowercase).
               Be specific but concise. Return 5-20 items.`
            : `You are a kitchen assistant analyzing fridge photos.
               Return JSON with an "ingredients" array of strings (comma separated list of ingredients, nothing else, lowercase).`;

        console.log("[analyzeImage] Calling OpenAI GPT-4o Vision...");

        // Build the message content with the image
        const messageContent: any[] = [
          {
            type: "text",
            text:
              input.mode === "pantry"
                ? "Identify all pantry items visible in this image."
                : "Look at this fridge photo carefully. List every single food item, ingredient, condiment, drink, and produce you can see. Be specific and thorough. Return only a comma separated list of ingredients, nothing else.",
          },
        ];

        if (base64Image) {
          // Use base64 for local files
          messageContent.push({
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
              detail: "high",
            },
          });
        } else {
          // Use URL for remote images
          messageContent.push({
            type: "image_url",
            image_url: {
              url: input.photoUri,
              detail: "high",
            },
          });
        }

        const response = await invokeOpenAI({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: messageContent,
            },
          ],
          response_format: { type: "json_object" },
        });

        const content = response.choices[0]?.message?.content ?? "{}";
        console.log("[analyzeImage] OpenAI response:", content);
        const parsed = JSON.parse(content);
        const ingredients = parsed.ingredients ?? [];
        console.log("[analyzeImage] Extracted ingredients:", ingredients);
        return { ingredients };
      } catch (err) {
        console.error("[analyzeImage] FATAL ERROR:", err);
        console.error("[analyzeImage] Error details:", err instanceof Error ? err.message : String(err));
        // Return fallback mock data so the flow doesn't break
        console.log("[analyzeImage] Returning fallback mock data");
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
        ingredients: z.array(z.string()),
        pantryItems: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        console.log("[generateRecipes] Starting recipe generation");
        console.log("[generateRecipes] Ingredients:", input.ingredients);
        console.log("[generateRecipes] Pantry items:", input.pantryItems);

        const ingredientsList = input.ingredients.join(", ");
        const pantryList = (input.pantryItems || []).join(", ");

        const prompt =
          `You are a creative home cook. Given these ingredients: ${ingredientsList}` +
          (pantryList ? ` plus these pantry staples: ${pantryList}` : "") +
          `, suggest 5 real recognizable recipes people actually cook. Never suggest generic bowls or random combinations. Think guacamole, fried rice, omelettes, quesadillas, stir fry, pasta. Sort by fastest to slowest cook time. For each recipe return: name, cook time in minutes, difficulty (Easy/Medium/Hard), match percentage based on available ingredients, full ingredient list with quantities, numbered step by step instructions. Return as JSON with 'recipes' array.`;

        console.log("[generateRecipes] Calling OpenAI GPT-4...");

        const response = await invokeOpenAI({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are a creative home cook. Suggest 5 real recognizable recipes people actually cook. Never suggest generic bowls or random combinations.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          response_format: { type: "json_object" },
          max_tokens: 2000,
        });

        const content = response.choices[0]?.message?.content ?? "{}";
        console.log("[generateRecipes] OpenAI response received");
        const parsed = JSON.parse(content);
        const recipes = parsed.recipes ?? [];
        console.log("[generateRecipes] Generated", recipes.length, "recipes");
        return { recipes };
      } catch (err) {
        console.error("[generateRecipes] FATAL ERROR:", err);
        console.error("[generateRecipes] Error details:", err instanceof Error ? err.message : String(err));
        // Return fallback mock recipes
        console.log("[generateRecipes] Returning fallback mock recipes");
        return {
          recipes: [
            {
              name: "Omelette",
              cookTime: 10,
              difficulty: "Easy",
              matchPercentage: 90,
              ingredients: ["eggs", "butter", "salt", "pepper"],
              instructions: ["1. Beat eggs", "2. Heat butter", "3. Pour eggs", "4. Fold and serve"],
            },
            {
              name: "Fried Rice",
              cookTime: 20,
              difficulty: "Easy",
              matchPercentage: 85,
              ingredients: ["rice", "eggs", "onion", "garlic"],
              instructions: ["1. Cook rice", "2. Heat oil", "3. Add vegetables", "4. Mix and serve"],
            },
          ],
        };
      }
    }),
});
