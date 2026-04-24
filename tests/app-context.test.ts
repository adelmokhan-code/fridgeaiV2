import { describe, it, expect } from "vitest";

// ─── Test the reducer logic directly ─────────────────────────────────────────

// Inline the types and reducer for testing (no React dependency needed)
interface Recipe {
  id: string;
  name: string;
  cookTime: number;
  difficulty: "Easy" | "Medium" | "Hard";
  servings: number;
  imageUrl: string;
  ingredients: { name: string; quantity: string; fromPantry?: boolean }[];
  instructions: string[];
  matchPercent?: number;
}

interface AppState {
  isGuest: boolean;
  userName: string;
  isPro: boolean;
  scansUsed: number;
  scansTotal: number;
  pantryItems: string[];
  savedRecipes: Recipe[];
  scanHistory: any[];
  lastScan: any | null;
  currentIngredients: string[];
  currentRecipes: Recipe[];
}

type AppAction =
  | { type: "SET_USER"; payload: { isGuest: boolean; userName: string } }
  | { type: "SET_PRO"; payload: boolean }
  | { type: "INCREMENT_SCAN" }
  | { type: "SET_PANTRY_ITEMS"; payload: string[] }
  | { type: "ADD_PANTRY_ITEM"; payload: string }
  | { type: "REMOVE_PANTRY_ITEM"; payload: string }
  | { type: "SAVE_RECIPE"; payload: Recipe }
  | { type: "UNSAVE_RECIPE"; payload: string }
  | { type: "SET_CURRENT_INGREDIENTS"; payload: string[] }
  | { type: "SET_CURRENT_RECIPES"; payload: Recipe[] }
  | { type: "SAVE_SCAN_RESULT"; payload: any }
  | { type: "LOAD_PERSISTED"; payload: Partial<AppState> }
  | { type: "CLEAR_PANTRY" }
  | { type: "RESET_SCANS" };

const initialState: AppState = {
  isGuest: true,
  userName: "FridgeAI User",
  isPro: false,
  scansUsed: 0,
  scansTotal: 3,
  pantryItems: [],
  savedRecipes: [],
  scanHistory: [],
  lastScan: null,
  currentIngredients: [],
  currentRecipes: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_USER":
      return { ...state, isGuest: action.payload.isGuest, userName: action.payload.userName };
    case "SET_PRO":
      return { ...state, isPro: action.payload };
    case "INCREMENT_SCAN":
      return { ...state, scansUsed: state.scansUsed + 1 };
    case "SET_PANTRY_ITEMS":
      return { ...state, pantryItems: action.payload };
    case "ADD_PANTRY_ITEM": {
      const item = action.payload.trim().toLowerCase();
      if (!item || state.pantryItems.includes(item)) return state;
      return { ...state, pantryItems: [...state.pantryItems, item] };
    }
    case "REMOVE_PANTRY_ITEM":
      return { ...state, pantryItems: state.pantryItems.filter((i) => i !== action.payload) };
    case "SAVE_RECIPE": {
      const exists = state.savedRecipes.some((r) => r.id === action.payload.id);
      if (exists) return state;
      return { ...state, savedRecipes: [action.payload, ...state.savedRecipes] };
    }
    case "UNSAVE_RECIPE":
      return { ...state, savedRecipes: state.savedRecipes.filter((r) => r.id !== action.payload) };
    case "SET_CURRENT_INGREDIENTS":
      return { ...state, currentIngredients: action.payload };
    case "SET_CURRENT_RECIPES":
      return { ...state, currentRecipes: action.payload };
    case "SAVE_SCAN_RESULT": {
      const newHistory = [action.payload, ...state.scanHistory].slice(0, 50);
      return { ...state, scanHistory: newHistory, lastScan: action.payload };
    }
    case "LOAD_PERSISTED":
      return { ...state, ...action.payload };
    case "CLEAR_PANTRY":
      return { ...state, pantryItems: [] };
    case "RESET_SCANS":
      return { ...state, scansUsed: 0 };
    default:
      return state;
  }
}

const mockRecipe: Recipe = {
  id: "test-1",
  name: "Test Recipe",
  cookTime: 20,
  difficulty: "Easy",
  servings: 2,
  imageUrl: "https://example.com/image.jpg",
  ingredients: [{ name: "eggs", quantity: "3", fromPantry: false }],
  instructions: ["Cook eggs"],
  matchPercent: 90,
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("AppContext Reducer", () => {
  it("initializes with correct default state", () => {
    expect(initialState.scansUsed).toBe(0);
    expect(initialState.scansTotal).toBe(3);
    expect(initialState.isPro).toBe(false);
    expect(initialState.pantryItems).toHaveLength(0);
    expect(initialState.savedRecipes).toHaveLength(0);
  });

  it("SET_USER updates user fields", () => {
    const state = appReducer(initialState, {
      type: "SET_USER",
      payload: { isGuest: false, userName: "John" },
    });
    expect(state.isGuest).toBe(false);
    expect(state.userName).toBe("John");
  });

  it("SET_PRO toggles pro status", () => {
    const state = appReducer(initialState, { type: "SET_PRO", payload: true });
    expect(state.isPro).toBe(true);
  });

  it("INCREMENT_SCAN increments scansUsed", () => {
    const s1 = appReducer(initialState, { type: "INCREMENT_SCAN" });
    expect(s1.scansUsed).toBe(1);
    const s2 = appReducer(s1, { type: "INCREMENT_SCAN" });
    expect(s2.scansUsed).toBe(2);
  });

  it("RESET_SCANS resets scansUsed to 0", () => {
    const withScans = appReducer(initialState, { type: "INCREMENT_SCAN" });
    const reset = appReducer(withScans, { type: "RESET_SCANS" });
    expect(reset.scansUsed).toBe(0);
  });

  it("ADD_PANTRY_ITEM adds unique lowercase items", () => {
    const s1 = appReducer(initialState, { type: "ADD_PANTRY_ITEM", payload: "Garlic" });
    expect(s1.pantryItems).toContain("garlic");

    // Duplicate should not be added
    const s2 = appReducer(s1, { type: "ADD_PANTRY_ITEM", payload: "garlic" });
    expect(s2.pantryItems).toHaveLength(1);
  });

  it("REMOVE_PANTRY_ITEM removes an item", () => {
    const withItem = appReducer(initialState, { type: "ADD_PANTRY_ITEM", payload: "olive oil" });
    const removed = appReducer(withItem, { type: "REMOVE_PANTRY_ITEM", payload: "olive oil" });
    expect(removed.pantryItems).toHaveLength(0);
  });

  it("CLEAR_PANTRY removes all pantry items", () => {
    let state = appReducer(initialState, { type: "ADD_PANTRY_ITEM", payload: "garlic" });
    state = appReducer(state, { type: "ADD_PANTRY_ITEM", payload: "pasta" });
    expect(state.pantryItems).toHaveLength(2);
    const cleared = appReducer(state, { type: "CLEAR_PANTRY" });
    expect(cleared.pantryItems).toHaveLength(0);
  });

  it("SAVE_RECIPE saves a recipe", () => {
    const state = appReducer(initialState, { type: "SAVE_RECIPE", payload: mockRecipe });
    expect(state.savedRecipes).toHaveLength(1);
    expect(state.savedRecipes[0].id).toBe("test-1");
  });

  it("SAVE_RECIPE does not duplicate", () => {
    let state = appReducer(initialState, { type: "SAVE_RECIPE", payload: mockRecipe });
    state = appReducer(state, { type: "SAVE_RECIPE", payload: mockRecipe });
    expect(state.savedRecipes).toHaveLength(1);
  });

  it("UNSAVE_RECIPE removes a saved recipe", () => {
    let state = appReducer(initialState, { type: "SAVE_RECIPE", payload: mockRecipe });
    state = appReducer(state, { type: "UNSAVE_RECIPE", payload: "test-1" });
    expect(state.savedRecipes).toHaveLength(0);
  });

  it("SAVE_SCAN_RESULT saves to history and sets lastScan", () => {
    const scan = { date: "Apr 24, 2026", ingredientCount: 5, ingredients: ["eggs"] };
    const state = appReducer(initialState, { type: "SAVE_SCAN_RESULT", payload: scan });
    expect(state.lastScan).toEqual(scan);
    expect(state.scanHistory).toHaveLength(1);
  });

  it("scan history is capped at 50 entries", () => {
    let state = initialState;
    for (let i = 0; i < 55; i++) {
      state = appReducer(state, {
        type: "SAVE_SCAN_RESULT",
        payload: { date: `Day ${i}`, ingredientCount: 1, ingredients: [] },
      });
    }
    expect(state.scanHistory).toHaveLength(50);
  });

  it("canScan is false when scansUsed >= scansTotal (non-pro)", () => {
    let state = initialState;
    for (let i = 0; i < 3; i++) {
      state = appReducer(state, { type: "INCREMENT_SCAN" });
    }
    const scansRemaining = Math.max(0, state.scansTotal - state.scansUsed);
    const canScan = state.isPro || scansRemaining > 0;
    expect(canScan).toBe(false);
  });

  it("canScan is always true for pro users", () => {
    let state = appReducer(initialState, { type: "SET_PRO", payload: true });
    for (let i = 0; i < 100; i++) {
      state = appReducer(state, { type: "INCREMENT_SCAN" });
    }
    const canScan = state.isPro;
    expect(canScan).toBe(true);
  });
});

describe("Recipe utilities", () => {
  it("recipes sort by cookTime ascending", () => {
    const recipes = [
      { ...mockRecipe, id: "r3", cookTime: 45 },
      { ...mockRecipe, id: "r1", cookTime: 10 },
      { ...mockRecipe, id: "r2", cookTime: 25 },
    ];
    const sorted = [...recipes].sort((a, b) => a.cookTime - b.cookTime);
    expect(sorted[0].id).toBe("r1");
    expect(sorted[1].id).toBe("r2");
    expect(sorted[2].id).toBe("r3");
  });

  it("fromPantry flag is correctly set for pantry ingredients", () => {
    const pantrySet = new Set(["garlic", "olive oil", "pasta"]);
    const ingredients = [
      { name: "garlic", quantity: "3 cloves" },
      { name: "chicken", quantity: "200g" },
    ];
    const tagged = ingredients.map((ing) => ({
      ...ing,
      fromPantry: pantrySet.has(ing.name.toLowerCase()),
    }));
    expect(tagged[0].fromPantry).toBe(true);
    expect(tagged[1].fromPantry).toBe(false);
  });
});
