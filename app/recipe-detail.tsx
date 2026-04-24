import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useApp } from "@/lib/app-context";
import { normalizeIngredients } from "@/lib/normalize-ingredients";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

function getDifficultyColor(difficulty: string): string {
  if (difficulty === "Easy") return "#639922";
  if (difficulty === "Medium") return "#FBBF24";
  return "#F87171";
}

export default function RecipeDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recipeId?: string }>();
  const { state, dispatch, isRecipeSaved } = useApp();
  const insets = useSafeAreaInsets();

  // Find recipe from current recipes or scan history
  const recipe =
    state.currentRecipes.find((r) => r.id === params.recipeId) ||
    state.lastScan?.recipes?.find((r) => r.id === params.recipeId) ||
    state.savedRecipes.find((r) => r.id === params.recipeId);

  const saved = recipe ? isRecipeSaved(recipe.id) : false;

  const handleToggleSave = () => {
    if (!recipe) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (saved) {
      dispatch({ type: "UNSAVE_RECIPE", payload: recipe.id });
    } else {
      dispatch({ type: "SAVE_RECIPE", payload: recipe });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  if (!recipe) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: "#FFFFFF", fontSize: 18 }}>Recipe not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: GREEN, fontSize: 16 }}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
      >
        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: recipe.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80" }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          {/* Gradient overlay at bottom of image */}
          <View style={styles.heroGradient} />

          {/* Back button */}
          <TouchableOpacity
            style={[styles.backButton, { top: 50 + insets.top }]}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <MaterialIcons name="chevron-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Save button */}
          <TouchableOpacity
            style={[styles.saveButton, { top: 50 + insets.top }]}
            onPress={handleToggleSave}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name={saved ? "favorite" : "favorite-border"}
              size={22}
              color={saved ? "#F87171" : "#FFFFFF"}
            />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & meta */}
          <Text style={styles.recipeName}>{recipe.name}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <MaterialIcons name="schedule" size={14} color={MUTED} />
              <Text style={styles.metaChipText}>{recipe.cookTime} min</Text>
            </View>
            <View style={styles.metaChip}>
              <MaterialIcons name="person" size={14} color={MUTED} />
              <Text style={styles.metaChipText}>{recipe.servings} servings</Text>
            </View>
            <View style={[styles.metaChip, { backgroundColor: getDifficultyColor(recipe.difficulty) + "22" }]}>
              <Text style={[styles.metaChipText, { color: getDifficultyColor(recipe.difficulty) }]}>
                {recipe.difficulty}
              </Text>
            </View>
          </View>

          {/* Ingredients */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <View style={styles.ingredientsList}>
              {(Array.isArray(recipe.ingredients) ? recipe.ingredients : []).map((ing, idx) => (
                <View key={idx} style={styles.ingredientRow}>
                  <View style={styles.ingredientDot} />
                  <Text style={styles.ingredientText}>
                    <Text style={styles.ingredientQuantity}>{ing.quantity} </Text>
                    {ing.name}
                  </Text>
                  {ing.fromPantry && (
                    <View style={styles.pantryBadge}>
                      <Text style={styles.pantryBadgeText}>pantry</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Instructions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            <View style={styles.instructionsList}>
              {recipe.instructions.map((step, idx) => (
                <View key={idx} style={styles.instructionRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{idx + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  heroContainer: {
    width: "100%",
    height: 280,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: "transparent",
    // Simulated gradient with opacity
  },
  backButton: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButton: {
    position: "absolute",
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },
  recipeName: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 34,
  },
  metaRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: SURFACE,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  metaChipText: {
    fontSize: 13,
    color: MUTED,
    fontWeight: "500",
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  ingredientsList: {
    gap: 10,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ingredientDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
    flexShrink: 0,
  },
  ingredientText: {
    fontSize: 15,
    color: "#FFFFFF",
    flex: 1,
    lineHeight: 22,
  },
  ingredientQuantity: {
    color: MUTED,
    fontWeight: "500",
  },
  pantryBadge: {
    backgroundColor: GREEN + "20",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: GREEN + "40",
  },
  pantryBadgeText: {
    fontSize: 10,
    color: GREEN,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  instructionsList: {
    gap: 16,
  },
  instructionRow: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  instructionText: {
    fontSize: 15,
    color: "#FFFFFF",
    flex: 1,
    lineHeight: 24,
  },
});
