import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import * as Haptics from "expo-haptics";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const { width } = Dimensions.get("window");
const GREEN = "#639922";
const BG = "#000000";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

// Curated recipe preview cards with Unsplash food photos
const RECIPE_IDEAS = [
  {
    id: "preview-1",
    name: "Chicken Fried Rice",
    cookTime: "20 min",
    difficulty: "Easy",
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&q=80",
  },
  {
    id: "preview-2",
    name: "Classic Omelette",
    cookTime: "10 min",
    difficulty: "Easy",
    image: "https://images.unsplash.com/photo-1510693206972-df098062cb71?w=400&q=80",
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning 👋";
  if (hour < 17) return "Good afternoon 👋";
  return "Good evening 👋";
}

function getDifficultyColor(difficulty: string): string {
  if (difficulty === "Easy") return "#639922";
  if (difficulty === "Medium") return "#FBBF24";
  return "#F87171";
}

export default function HomeScreen() {
  const router = useRouter();
  const { state, scansRemaining, canScan } = useApp();

  const handleScan = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!canScan) {
      router.push("/paywall" as any);
    } else {
      router.push("/pre-scan-tips" as any);
    }
  };

  const handleViewRecipes = () => {
    if (state.lastScan?.recipes && state.lastScan.recipes.length > 0) {
      router.push({
        pathname: "/recipe-results" as any,
        params: { fromHistory: "true" },
      });
    }
  };

  const scansUsed = state.scansUsed;
  const scansTotal = state.scansTotal;
  const progressPercent = state.isPro ? 1 : Math.max(0, (scansTotal - scansUsed) / scansTotal);

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.title}>What's in your fridge?</Text>
        </View>

        {/* Scan Counter Card — hidden for Pro */}
        {!state.isPro && (
          <View style={styles.card}>
            <View style={styles.scanCounterRow}>
              <View>
                <Text style={styles.cardLabel}>Scans remaining</Text>
                <Text style={styles.scanCount}>
                  <Text style={{ color: GREEN }}>{Math.max(0, scansTotal - scansUsed)}</Text>
                  <Text style={{ color: MUTED }}>/{scansTotal}</Text>
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push("/paywall" as any)}
                style={styles.upgradeButton}
                activeOpacity={0.8}
              >
                <MaterialIcons name="workspace-premium" size={14} color={GREEN} />
                <Text style={styles.upgradeText}>Upgrade</Text>
              </TouchableOpacity>
            </View>
            {/* Progress bar */}
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPercent * 100}%` }]} />
            </View>
          </View>
        )}

        {/* Last Scan Card */}
        {state.lastScan ? (
          <View style={styles.card}>
            <View style={styles.lastScanRow}>
              <View style={styles.lastScanIcon}>
                <MaterialIcons name="kitchen" size={20} color={GREEN} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardLabel}>Last scan</Text>
                <Text style={styles.lastScanDate}>{state.lastScan.date}</Text>
                <Text style={styles.lastScanInfo}>
                  {state.lastScan.ingredientCount} ingredients found
                </Text>
              </View>
              <TouchableOpacity
                style={styles.viewRecipesButton}
                onPress={handleViewRecipes}
                activeOpacity={0.8}
              >
                <Text style={styles.viewRecipesText}>View recipes</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={[styles.card, styles.emptyLastScan]}>
            <MaterialIcons name="kitchen" size={32} color="#2A2A2A" />
            <Text style={styles.emptyLastScanText}>No scans yet</Text>
            <Text style={styles.emptyLastScanSub}>Tap the camera button to scan your fridge</Text>
          </View>
        )}

        {/* Recipe Ideas */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recipe Ideas</Text>
          <Text style={styles.sectionSub}>Scan your fridge for personalized recipes</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.recipeRow}
        >
          {RECIPE_IDEAS.map((recipe) => (
            <TouchableOpacity
              key={recipe.id}
              style={styles.recipeCard}
              onPress={handleScan}
              activeOpacity={0.85}
            >
              <Image
                source={{ uri: recipe.image }}
                style={styles.recipeImage}
                resizeMode="cover"
              />
              <View style={styles.recipeCardBody}>
                <Text style={styles.recipeName} numberOfLines={2}>{recipe.name}</Text>
                <View style={styles.recipeMetaRow}>
                  <View style={styles.recipeMeta}>
                    <MaterialIcons name="schedule" size={12} color={MUTED} />
                    <Text style={styles.recipeMetaText}>{recipe.cookTime}</Text>
                  </View>
                  <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(recipe.difficulty) + "22" }]}>
                    <Text style={[styles.difficultyText, { color: getDifficultyColor(recipe.difficulty) }]}>
                      {recipe.difficulty}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Spacer for scan button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Scan Fridge Button — sits above tab bar */}
      <View style={styles.scanButtonContainer}>
        <TouchableOpacity
          style={[styles.scanButton, !canScan && styles.scanButtonDisabled]}
          onPress={handleScan}
          activeOpacity={0.85}
        >
          <MaterialIcons name="camera-alt" size={22} color="#FFFFFF" />
          <Text style={styles.scanButtonText}>
            {canScan ? "Scan your fridge" : "Upgrade to scan"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: MUTED,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  emptyLastScan: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyLastScanText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#555",
  },
  emptyLastScanSub: {
    fontSize: 13,
    color: "#444",
    textAlign: "center",
  },
  scanCounterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  cardLabel: {
    fontSize: 12,
    color: MUTED,
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  scanCount: {
    fontSize: 24,
    fontWeight: "700",
  },
  upgradeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: GREEN + "18",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: GREEN + "40",
  },
  upgradeText: {
    fontSize: 13,
    fontWeight: "600",
    color: GREEN,
  },
  progressTrack: {
    height: 6,
    backgroundColor: "#2A2A2A",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: GREEN,
    borderRadius: 3,
  },
  lastScanRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  lastScanIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: GREEN + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  lastScanDate: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  lastScanInfo: {
    fontSize: 12,
    color: MUTED,
    marginTop: 2,
  },
  viewRecipesButton: {
    backgroundColor: GREEN,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  viewRecipesText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  sectionSub: {
    fontSize: 13,
    color: MUTED,
    marginTop: 2,
  },
  recipeRow: {
    gap: 14,
    paddingRight: 4,
  },
  recipeCard: {
    width: (width - 56) / 2,
    backgroundColor: SURFACE,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  recipeImage: {
    width: "100%",
    height: 120,
  },
  recipeCardBody: {
    padding: 12,
    gap: 8,
  },
  recipeName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
    lineHeight: 20,
  },
  recipeMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recipeMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  recipeMetaText: {
    fontSize: 11,
    color: MUTED,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: "600",
  },
  scanButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 16,
    paddingTop: 12,
    backgroundColor: BG,
    borderTopWidth: 1,
    borderTopColor: "#111",
  },
  scanButton: {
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
  scanButtonDisabled: {
    backgroundColor: "#2A2A2A",
  },
  scanButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
