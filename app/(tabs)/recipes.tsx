import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import type { Recipe } from "@/lib/app-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

function getDifficultyColor(difficulty: string): string {
  if (difficulty === "Easy") return "#639922";
  if (difficulty === "Medium") return "#FBBF24";
  return "#F87171";
}

function SavedRecipeCard({ recipe, onPress, onUnsave }: {
  recipe: Recipe;
  onPress: () => void;
  onUnsave: () => void;
}) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <Image
        source={{ uri: recipe.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80" }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardBody}>
        <Text style={styles.cardName} numberOfLines={2}>{recipe.name}</Text>
        <View style={styles.cardMeta}>
          <View style={styles.metaItem}>
            <MaterialIcons name="schedule" size={13} color={MUTED} />
            <Text style={styles.metaText}>{recipe.cookTime} min</Text>
          </View>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(recipe.difficulty) + "22" }]}>
            <Text style={[styles.difficultyText, { color: getDifficultyColor(recipe.difficulty) }]}>
              {recipe.difficulty}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.unsaveButton}
        onPress={onUnsave}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MaterialIcons name="favorite" size={20} color="#F87171" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function RecipesScreen() {
  const router = useRouter();
  const { state, dispatch } = useApp();

  const handleRecipePress = (recipe: Recipe) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Ensure recipe is in currentRecipes for detail screen
    dispatch({ type: "SET_CURRENT_RECIPES", payload: [recipe, ...state.currentRecipes.filter(r => r.id !== recipe.id)] });
    router.push({
      pathname: "/recipe-detail" as any,
      params: { recipeId: recipe.id },
    });
  };

  const handleUnsave = (recipeId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch({ type: "UNSAVE_RECIPE", payload: recipeId });
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <View style={styles.header}>
        <Text style={styles.title}>Saved Recipes</Text>
        <Text style={styles.subtitle}>
          {state.savedRecipes.length > 0
            ? `${state.savedRecipes.length} recipe${state.savedRecipes.length !== 1 ? "s" : ""} saved`
            : "Your favorites will appear here"}
        </Text>
      </View>

      {state.savedRecipes.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconCircle}>
            <MaterialIcons name="restaurant" size={56} color="#2A2A2A" />
          </View>
          <Text style={styles.emptyTitle}>No saved recipes yet</Text>
          <Text style={styles.emptyText}>
            Tap the heart icon on any recipe to save it here
          </Text>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => router.push("/pre-scan-tips" as any)}
            activeOpacity={0.85}
          >
            <MaterialIcons name="camera-alt" size={18} color="#FFFFFF" />
            <Text style={styles.scanButtonText}>Scan your fridge</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={state.savedRecipes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SavedRecipeCard
              recipe={item}
              onPress={() => handleRecipePress(item)}
              onUnsave={() => handleUnsave(item.id)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 14,
    color: MUTED,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A2A2A",
    flexDirection: "row",
    alignItems: "center",
  },
  cardImage: {
    width: 90,
    height: 90,
  },
  cardBody: {
    flex: 1,
    padding: 12,
    gap: 6,
  },
  cardName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 20,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    color: MUTED,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: "600",
  },
  unsaveButton: {
    paddingRight: 14,
    paddingLeft: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: SURFACE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2A2A2A",
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 15,
    color: MUTED,
    textAlign: "center",
    lineHeight: 22,
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: GREEN,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  scanButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
