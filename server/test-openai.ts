/**
 * Diagnostic script to test OpenAI API connectivity
 * Run with: npx tsx server/test-openai.ts
 */

import { ENV } from "./_core/env";
import { invokeOpenAI } from "./_core/openai";

async function testOpenAIConnection() {
  console.log("=== OpenAI API Diagnostic ===\n");

  // Check environment variables
  console.log("1. Environment Variables:");
  console.log(`   OPENAI_API_KEY present: ${!!ENV.openaiApiKey}`);
  console.log(`   OPENAI_API_KEY starts with 'sk-': ${ENV.openaiApiKey?.startsWith("sk-")}`);
  console.log(`   OPENAI_API_KEY length: ${ENV.openaiApiKey?.length}`);
  console.log();

  if (!ENV.openaiApiKey) {
    console.error("ERROR: OPENAI_API_KEY is not set!");
    process.exit(1);
  }

  // Test basic API call
  console.log("2. Testing basic GPT-4o API call...");
  try {
    const response = await invokeOpenAI({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: "Return JSON with key 'test' and value 'success'",
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 100,
    });

    console.log(`   ✓ API call successful`);
    console.log(`   Model: ${response.model}`);
    console.log(`   Tokens used: ${response.usage?.total_tokens}`);
    console.log(`   Response: ${response.choices[0]?.message?.content}`);
    console.log();
  } catch (err) {
    console.error(`   ✗ API call failed:`, err);
    process.exit(1);
  }

  // Test vision capability
  console.log("3. Testing GPT-4o Vision with image URL...");
  try {
    const testImageUrl =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Good_Food_Display_-_NCI_Visuals_Online.jpg/1200px-Good_Food_Display_-_NCI_Visuals_Online.jpg";

    const response = await invokeOpenAI({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "List 5 food items in this image. Return JSON with key 'items' as array of strings.",
            },
            {
              type: "image_url",
              image_url: { url: testImageUrl, detail: "high" },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 200,
    });

    console.log(`   ✓ Vision API call successful`);
    const content = response.choices[0]?.message?.content;
    console.log(`   Response: ${content}`);
    console.log();
  } catch (err) {
    console.error(`   ✗ Vision API call failed:`, err);
    process.exit(1);
  }

  // Test recipe generation
  console.log("4. Testing recipe generation with sample ingredients...");
  try {
    const response = await invokeOpenAI({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a creative home cook. Suggest 2 real recipes based on given ingredients.",
        },
        {
          role: "user",
          content:
            "Given these ingredients: eggs, cheese, butter, suggest 2 real recipes. Return JSON with 'recipes' array containing recipe names only.",
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 300,
    });

    console.log(`   ✓ Recipe generation successful`);
    const content = response.choices[0]?.message?.content;
    console.log(`   Response: ${content}`);
    console.log();
  } catch (err) {
    console.error(`   ✗ Recipe generation failed:`, err);
    process.exit(1);
  }

  console.log("=== All tests passed! ===");
}

testOpenAIConnection().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
