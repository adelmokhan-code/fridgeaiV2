import React, { createContext, useContext, useEffect, useReducer } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Recipe {
  id: string;
  name: string;
  cookTime: number; // minutes
  difficulty: "Easy" | "Medium" | "Hard";
  servings: number;
  imageUrl: string;
  ingredients: { name: string; quantity: string; fromPantry?: boolean }[];
  instructions: string[];
  matchPercent?: number;
}

export interface ScanResult {
  date: string;
  ingredientCount: number;
  ingredients: string[];
  recipes?: Recipe[];
}

export interface AppState {
  // Auth
  isGuest: boolean;
  userName: string;
  isPro: boolean;

  // Scan
  scansUsed: number;
  scansTotal: number;

  // Data
  pantryItems: string[];
  savedRecipes: Recipe[];
  scanHistory: ScanResult[];
  lastScan: ScanResult | null;

  // Current session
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
  | { type: "SAVE_SCAN_RESULT"; payload: ScanResult }
  | { type: "LOAD_PERSISTED"; payload: Partial<AppState> }
  | { type: "CLEAR_PANTRY" }
  | { type: "RESET_SCANS" };

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  PANTRY: "fridgeai_pantry",
  SAVED_RECIPES: "fridgeai_saved_recipes",
  SCAN_HISTORY: "fridgeai_scan_history",
  SCANS_USED: "fridgeai_scans_used",
  IS_PRO: "fridgeai_is_pro",
  USER_NAME: "fridgeai_user_name",
  IS_GUEST: "fridgeai_is_guest",
  LAST_SCAN: "fridgeai_last_scan",
  HAS_LAUNCHED: "fridgeai_has_launched",
};

// ─── Initial State ────────────────────────────────────────────────────────────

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

// ─── Reducer ──────────────────────────────────────────────────────────────────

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

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helpers
  scansRemaining: number;
  canScan: boolean;
  isRecipeSaved: (id: string) => boolean;
  persistState: (updates: Partial<AppState>) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load persisted data on mount
  useEffect(() => {
    async function loadPersisted() {
      try {
        const [
          pantry,
          savedRecipes,
          scanHistory,
          scansUsed,
          isPro,
          userName,
          isGuest,
          lastScan,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.PANTRY),
          AsyncStorage.getItem(STORAGE_KEYS.SAVED_RECIPES),
          AsyncStorage.getItem(STORAGE_KEYS.SCAN_HISTORY),
          AsyncStorage.getItem(STORAGE_KEYS.SCANS_USED),
          AsyncStorage.getItem(STORAGE_KEYS.IS_PRO),
          AsyncStorage.getItem(STORAGE_KEYS.USER_NAME),
          AsyncStorage.getItem(STORAGE_KEYS.IS_GUEST),
          AsyncStorage.getItem(STORAGE_KEYS.LAST_SCAN),
        ]);

        const updates: Partial<AppState> = {};
        if (pantry) updates.pantryItems = JSON.parse(pantry);
        if (savedRecipes) updates.savedRecipes = JSON.parse(savedRecipes);
        if (scanHistory) updates.scanHistory = JSON.parse(scanHistory);
        if (scansUsed) updates.scansUsed = parseInt(scansUsed, 10);
        if (isPro) updates.isPro = isPro === "true";
        if (userName) updates.userName = userName;
        if (isGuest !== null) updates.isGuest = isGuest === "true";
        if (lastScan) updates.lastScan = JSON.parse(lastScan);

        dispatch({ type: "LOAD_PERSISTED", payload: updates });
      } catch (e) {
        console.error("Failed to load persisted state", e);
      }
    }
    loadPersisted();
  }, []);

  // Persist relevant state changes
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.PANTRY, JSON.stringify(state.pantryItems));
  }, [state.pantryItems]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.SAVED_RECIPES, JSON.stringify(state.savedRecipes));
  }, [state.savedRecipes]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.SCAN_HISTORY, JSON.stringify(state.scanHistory));
  }, [state.scanHistory]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.SCANS_USED, String(state.scansUsed));
  }, [state.scansUsed]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.IS_PRO, String(state.isPro));
  }, [state.isPro]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, state.userName);
  }, [state.userName]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEYS.IS_GUEST, String(state.isGuest));
  }, [state.isGuest]);

  useEffect(() => {
    if (state.lastScan) {
      AsyncStorage.setItem(STORAGE_KEYS.LAST_SCAN, JSON.stringify(state.lastScan));
    }
  }, [state.lastScan]);

  const scansRemaining = state.isPro ? Infinity : Math.max(0, state.scansTotal - state.scansUsed);
  const canScan = state.isPro || scansRemaining > 0;

  const isRecipeSaved = (id: string) => state.savedRecipes.some((r) => r.id === id);

  const persistState = async (updates: Partial<AppState>) => {
    dispatch({ type: "LOAD_PERSISTED", payload: updates });
  };

  return (
    <AppContext.Provider value={{ state, dispatch, scansRemaining, canScan, isRecipeSaved, persistState }}>
      {children}
    </AppContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export { STORAGE_KEYS };
