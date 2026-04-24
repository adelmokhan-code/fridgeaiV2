import { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import { trpc } from "@/lib/trpc";
import * as Haptics from "expo-haptics";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import type { Recipe } from "@/lib/app-context";

const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

// Food photo mapping for recipes
const FOOD_PHOTOS: Record<string, string> = {
  default: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
  "chicken fried rice": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80",
  "fried rice": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80",
  "scrambled eggs": "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=400&q=80",
  "omelette": "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=400&q=80",
  "pasta": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&q=80",
  "garlic pasta": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&q=80",
  "guacamole": "https://images.unsplash.com/photo-1541519227354-08fa5d50c820?w=400&q=80",
  "chicken": "https://images.unsplash.com/photo-1598103442097-8b74394b95c3?w=400&q=80",
  "salad": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80",
  "soup": "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&q=80",
  "stir fry": "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80",
  "sandwich": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&q=80",
  "breakfast burrito": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&q=80",
  "quesadilla": "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=400&q=80",
  "steak": "https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=400&q=80",
  "pizza": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80",
  "tacos": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&q=80",
  "curry": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80",
};

function getPhotoForRecipe(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, url] of Object.entries(FOOD_PHOTOS)) {
    if (lower.includes(key)) return url;
  }
  return FOOD_PHOTOS.default;
}

export default function IngredientReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ ingredients?: string }>();
  const { state, dispatch } = useApp();

  // Helper function to safely convert ingredients to array
  const parseIngredients = (data: any): string[] => {
    console.log("[IngredientReview] Parsing ingredients, type:", typeof data, "value:", data);
    
    // If it's already an array, return it
    if (Array.isArray(data)) {
      console.log("[IngredientReview] Data is already an array, length:", data.length);
      return data;
    }
    
    // If it's a string, try to parse as JSON first, then fallback to comma-separated
    if (typeof data === "string") {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          console.log("[IngredientReview] Successfully parsed JSON array, length:", parsed.length);
          return parsed;
        }
      } catch (e) {
        // JSON parse failed, treat as comma-separated string
        console.log("[IngredientReview] JSON parse failed, treating as comma-separated string");
      }
      
      // Split comma-separated string into array
      const items = data
        .split(",")
        .map((item: string) => item.trim().toLowerCase())
        .filter((item: string) => item.length > 0);
      console.log("[IngredientReview] Converted comma-separated string to array, length:", items.length);
      return items;
    }
    
    // Fallback: return empty array
    console.log("[IngredientReview] Invalid data type, returning empty array");
    return [];
  };

  const initialIngredients: string[] = params.ingredients
    ? parseIngredients(params.ingredients)
    : state.currentIngredients && Array.isArray(state.currentIngredients)
      ? state.currentIngredients
      : [];

  const [ingredients, setIngredients] = useState<string[]>(initialIngredients);
  const [newIngredient, setNewIngredient] = useState("");
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const generateMutation = trpc.generateRecipes.useMutation();

  const removeIngredient = (item: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIngredients((prev) => prev.filter((i) => i !== item));
  };

  const addIngredient = () => {
    const trimmed = newIngredient.trim().toLowerCase();
    if (!trimmed) return;
    if (ingredients.includes(trimmed)) {
      Alert.alert("Already added", `"${trimmed}" is already in your list.`);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIngredients((prev) => [...prev, trimmed]);
    setNewIngredient("");
    setAdding(false);
  };

  const handleFindRecipes = async () => {
    if (ingredients.length === 0) {
      Alert.alert("No ingredients", "Add at least one ingredient to find recipes.");
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const result = await generateMutation.mutateAsync({
        ingredients,
        pantryItems: state.pantryItems,
      });

      const recipes: Recipe[] = (result.recipes ?? []).map((r: any) => ({
        ...r,
        imageUrl: getPhotoForRecipe(r.name),
      }));

      dispatch({ type: "SET_CURRENT_RECIPES", payload: recipes });

      // Save scan result
      const scanResult = {
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        ingredientCount: ingredients.length,
        ingredients,
        recipes,
      };
      dispatch({ type: "SAVE_SCAN_RESULT", payload: scanResult });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/recipe-results" as any);
    } catch (err) {
      console.error("Generate recipes error:", err);
      Alert.alert("Error", "Failed to generate recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Found {ingredients.length} ingredients</Text>
          <Text style={styles.subtitle}>Remove anything that's wrong, or add what's missing</Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Ingredient tags */}
        <View style={styles.tagsWrap}>
          {ingredients.map((item) => (
            <View key={item} style={styles.tag}>
              <Text style={styles.tagText}>{item}</Text>
              <TouchableOpacity
                onPress={() => removeIngredient(item)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons name="close" size={14} color={GREEN} />
              </TouchableOpacity>
            </View>
          ))}

          {/* Add ingredient button/input */}
          {adding ? (
            <View style={styles.addInputWrap}>
              <TextInput
                ref={inputRef}
                style={styles.addInput}
                value={newIngredient}
                onChangeText={setNewIngredient}
                placeholder="Type ingredient..."
                placeholderTextColor={MUTED}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={addIngredient}
                onBlur={() => {
                  if (!newIngredient.trim()) setAdding(false);
                }}
              />
              <TouchableOpacity onPress={addIngredient} style={styles.addConfirmBtn}>
                <MaterialIcons name="check" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addTag}
              onPress={() => {
                setAdding(true);
                setTimeout(() => inputRef.current?.focus(), 100);
              }}
              activeOpacity={0.8}
            >
              <MaterialIcons name="add" size={16} color={GREEN} />
              <Text style={styles.addTagText}>Add ingredient</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Pantry note */}
        {state.pantryItems.length > 0 && (
          <View style={styles.pantryNote}>
            <MaterialIcons name="kitchen" size={16} color={GREEN} />
            <Text style={styles.pantryNoteText}>
              {state.pantryItems.length} pantry items will also be included
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Find Recipes Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.findButton, loading && styles.findButtonDisabled]}
          onPress={handleFindRecipes}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <MaterialIcons name="restaurant" size={20} color="#FFFFFF" />
              <Text style={styles.findButtonText}>Find recipes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SURFACE,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 13,
    color: MUTED,
    marginTop: 4,
    lineHeight: 18,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: GREEN + "18",
    borderWidth: 1,
    borderColor: GREEN + "40",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  tagText: {
    fontSize: 14,
    color: GREEN,
    fontWeight: "500",
  },
  addTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: SURFACE,
    borderWidth: 1,
    borderColor: "#2A2A2A",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderStyle: "dashed",
  },
  addTagText: {
    fontSize: 14,
    color: MUTED,
  },
  addInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SURFACE,
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 4,
    gap: 8,
    minWidth: 160,
  },
  addInput: {
    flex: 1,
    fontSize: 14,
    color: "#FFFFFF",
    paddingVertical: 4,
  },
  addConfirmBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  pantryNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 24,
    backgroundColor: GREEN + "10",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: GREEN + "30",
  },
  pantryNoteText: {
    fontSize: 13,
    color: GREEN,
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#111",
  },
  findButton: {
    backgroundColor: GREEN,
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  findButtonDisabled: {
    opacity: 0.6,
  },
  findButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
