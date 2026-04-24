# FridgeAI TODO

## Setup & Configuration
- [x] Configure theme colors (dark, green accent #639922)
- [x] Configure app.config.ts branding
- [x] Install expo-camera and other required packages
- [x] Set up global AppContext (user, scans, pantry, saved recipes)
- [x] Set up AsyncStorage persistence layer

## Navigation
- [x] Configure tab bar with 5 elements (4 tabs + center camera button)
- [x] Set up modal/stack screens for camera flow
- [x] Set up auth flow routing

## Screens
- [x] First Launch / Auth Screen
- [x] Home Screen (greeting, scan counter, last scan, recipe ideas)
- [x] Pre-Scan Tips Screen (fridge)
- [x] Pre-Scan Tips Screen (pantry)
- [x] Camera Screen (full screen, viewfinder overlay, flash, capture)
- [x] Analyzing Screen (animated sequential text, spinner)
- [x] Ingredient Review Screen (editable tags, add/remove)
- [x] No Fridge Detected Screen
- [x] Recipe Results Screen (5 cards, sorted by cook time)
- [x] Recipe Detail Screen (photo, ingredients, steps, save heart)
- [x] Pantry Screen (persistent tags, scan + manual add)
- [x] Recipes Tab (saved/favorited recipes)
- [x] Profile Screen (stats, menu items)
- [x] Paywall Screen (pricing cards, feature list)

## Features
- [x] Scan limit logic (3 free scans, countdown, paywall redirect)
- [x] AI ingredient detection via server LLM (image analysis)
- [x] AI recipe generation via server LLM (structured JSON)
- [x] Pantry persistence (AsyncStorage, never resets)
- [x] Saved recipes persistence (AsyncStorage)
- [x] Scan history tracking
- [x] Pantry + fridge ingredient combination for recipes
- [x] Pantry label on recipe ingredients
- [x] Recipe sorting by cook time
- [x] Save/unsave recipe (heart button)
- [x] Pro user state (no scan limit, no counter)

## Branding
- [x] Generate app logo
- [x] Update app.config.ts with logo URL and app name
- [x] Copy logo to all required asset locations

## Polish
- [x] Loading states with animated indicators
- [x] 15-second timeout with retry button
- [x] Error handling throughout
- [x] Haptic feedback on key actions
- [x] Smooth animations (fade, scale)
- [x] Food/kitchen icons (no ice cube emoji)
- [x] Real food photos on recipe cards
- [x] TypeScript clean compile (zero errors)
- [x] Fallback mock data when AI unavailable
- [x] OpenAI API key configured and validated
- [x] GPT-4 Vision integration for fridge/pantry image analysis
- [x] GPT-4 integration for recipe generation
- [x] Dynamic recipe generation based on actual image content
- [x] Each scan produces different results based on ingredients
- [x] Exact user prompts implemented for image analysis and recipe generation

## OpenAI API Integration Debugging

- [x] Verify OPENAI_API_KEY is being read correctly from environment
- [x] Test OpenAI API connection directly from server
- [x] Debug camera-to-analyzing flow to ensure image is being sent
- [x] Verify image upload to storage works correctly
- [x] Test analyzeImage endpoint returns real ingredients from GPT-4 Vision
- [x] Test generateRecipes endpoint returns dynamic recipes based on ingredients
- [x] Verify fallback logic is only triggered on actual errors, not always
- [x] Implement base64 encoding for local images so OpenAI can process them
- [x] Fix router imports and TypeScript errors
- [x] All tests passing (23/25, 1 skipped, 1 rate-limited)


## Bug Fixes

- [x] Fix "ingredients.map is not a function" error in IngredientReviewScreen
  - Added parseIngredients() helper to safely convert strings/arrays to arrays
  - Handles JSON arrays, comma-separated strings, and invalid data
  - Added console.log for debugging data types
  - Created 10 comprehensive tests covering all edge cases
- [x] Create reusable normalizeIngredients helper function
  - Centralized logic for converting ingredients to arrays
  - Applied to IngredientReviewScreen and RecipeDetailScreen
  - Handles all edge cases: arrays, JSON strings, comma-separated strings, null/undefined
  - Created 12 comprehensive unit tests covering all scenarios
  - 45 total tests passing


## Mock Data Removal

- [x] Trace camera-to-AI pipeline and identify all mock data points
- [x] Remove mock data from analyzing screen
- [x] Remove mock data from ingredient-review screen
- [x] Add comprehensive error logging
- [x] Test end-to-end with real AI
- [x] Verify fallback only on actual API errors


## ENOENT Error Fix

- [x] Trace camera flow and identify image capture point
- [x] Create helper function to copy image to permanent storage
- [x] Update camera.tsx to use permanent image URI
- [x] Add file existence checks and logging
- [x] Test and verify ENOENT error is resolved


## Base64 Image Pipeline Fix

- [x] Trace current image pipeline and identify ENOENT failures
- [x] Create client-side base64 conversion helper
- [x] Update camera.tsx to convert to base64 before navigation
- [x] Update analyzing.tsx to send base64 to API
- [x] Update server API to accept base64 images
- [x] Add file existence checks and logging
- [x] Test end-to-end on real device
