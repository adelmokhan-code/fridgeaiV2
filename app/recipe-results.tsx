import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import type { Recipe } from "@/lib/app-context";
import * as Haptics from "expo-haptics";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const { width } = Dimensions.get("window");
const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

function getDifficultyColor(difficulty: string): string {
  if (difficulty === "Easy") return "#639922";
  if (difficulty === "Medium") return "#FBBF24";
  return "#F87171";
}

function RecipeCard({ recipe, onPress }: { recipe: Recipe; onPress: () => void }) {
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
            <MaterialIcons name="schedule" size={14} color={MUTED} />
            <Text style={styles.metaText}>{recipe.cookTime} min</Text>
          </View>
          <View style={styles.metaItem}>
            <MaterialIcons name="person" size={14} color={MUTED} />
            <Text style={styles.metaText}>{recipe.servings} servings</Text>
          </View>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(recipe.difficulty) + "22" }]}>
            <Text style={[styles.difficultyText, { color: getDifficultyColor(recipe.difficulty) }]}>
              {recipe.difficulty}
            </Text>
          </View>
        </View>
        {recipe.matchPercent !== undefined && (
          <View style={styles.matchRow}>
            <View style={styles.matchBar}>
              <View style={[styles.matchFill, { width: `${recipe.matchPercent}%` }]} />
            </View>
            <Text style={styles.matchText}>{recipe.matchPercent}% match</Text>
          </View>
        )}
      </View>
      <View style={styles.cardArrow}>
        <MaterialIcons name="chevron-right" size={20} color={MUTED} />
      </View>
    </TouchableOpacity>
  );
}

export default function RecipeResultsScreen() {
  const router = useRouter();
  const { state } = useApp();
  const recipes = state.currentRecipes.length > 0
    ? state.currentRecipes
    : (state.lastScan?.recipes ?? []);

  const handleRecipePress = (recipe: Recipe) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/recipe-detail" as any,
      params: { recipeId: recipe.id },
    });
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="chevron-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Recipe Ideas</Text>
          <Text style={styles.subtitle}>
            {recipes.length} recipes • sorted by cook time
          </Text>
        </View>
      </View>

      {recipes.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="restaurant" size={64} color="#2A2A2A" />
          <Text style={styles.emptyTitle}>No recipes found</Text>
          <Text style={styles.emptyText}>Try scanning your fridge again with more ingredients</Text>
          <TouchableOpacity
            style={styles.scanAgainButton}
            onPress={() => router.replace("/pre-scan-tips" as any)}
            activeOpacity={0.85}
          >
            <Text style={styles.scanAgainText}>Scan Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={recipes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RecipeCard recipe={item} onPress={() => handleRecipePress(item)} />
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
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SURFACE,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 13,
    color: MUTED,
    marginTop: 2,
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
    width: 100,
    height: 100,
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
    gap: 10,
    flexWrap: "wrap",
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
  matchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  matchBar: {
    flex: 1,
    height: 4,
    backgroundColor: "#2A2A2A",
    borderRadius: 2,
    overflow: "hidden",
  },
  matchFill: {
    height: "100%",
    backgroundColor: GREEN,
    borderRadius: 2,
  },
  matchText: {
    fontSize: 11,
    color: GREEN,
    fontWeight: "600",
    minWidth: 56,
  },
  cardArrow: {
    paddingRight: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  emptyText: {
    fontSize: 15,
    color: MUTED,
    textAlign: "center",
    lineHeight: 22,
  },
  scanAgainButton: {
    backgroundColor: GREEN,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  scanAgainText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
