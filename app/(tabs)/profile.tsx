import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

function SettingRow({
  icon,
  label,
  value,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <MaterialIcons name={icon as any} size={18} color={danger ? "#F87171" : GREEN} />
      </View>
      <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>{label}</Text>
      {value ? (
        <Text style={styles.settingValue}>{value}</Text>
      ) : (
        onPress && <MaterialIcons name="chevron-right" size={20} color={MUTED} />
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { state, dispatch, scansRemaining } = useApp();

  const handleUpgrade = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/paywall" as any);
  };

  const handleClearPantry = () => {
    Alert.alert(
      "Clear Pantry",
      "Are you sure you want to remove all pantry items?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            dispatch({ type: "CLEAR_PANTRY" });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const handleResetScans = () => {
    Alert.alert(
      "Reset Scan Count",
      "This will reset your scan counter for testing purposes.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          onPress: () => {
            dispatch({ type: "RESET_SCANS" });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarCircle}>
            <MaterialIcons name="person" size={40} color={GREEN} />
          </View>
          <Text style={styles.userName}>
            {state.isPro ? "FridgeAI Pro" : "Free Plan"}
          </Text>
          <Text style={styles.userSub}>
            {state.isPro ? "Unlimited scans" : `${scansRemaining} scans remaining this month`}
          </Text>
        </View>

        {/* Pro upgrade banner */}
        {!state.isPro && (
          <TouchableOpacity style={styles.proBanner} onPress={handleUpgrade} activeOpacity={0.85}>
            <View style={styles.proBannerLeft}>
              <MaterialIcons name="workspace-premium" size={22} color={GREEN} />
              <View>
                <Text style={styles.proBannerTitle}>Upgrade to Pro</Text>
                <Text style={styles.proBannerSub}>Unlimited scans + AI-powered recipes</Text>
              </View>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={GREEN} />
          </TouchableOpacity>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{state.scansUsed}</Text>
            <Text style={styles.statLabel}>Total scans</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{state.savedRecipes.length}</Text>
            <Text style={styles.statLabel}>Saved recipes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{state.pantryItems.length}</Text>
            <Text style={styles.statLabel}>Pantry items</Text>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingsCard}>
            <SettingRow
              icon="workspace-premium"
              label="Subscription"
              value={state.isPro ? "Pro" : "Free"}
              onPress={!state.isPro ? handleUpgrade : undefined}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="kitchen"
              label="Pantry items"
              value={`${state.pantryItems.length} items`}
              onPress={() => router.push("/(tabs)/pantry" as any)}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="bookmark"
              label="Saved recipes"
              value={`${state.savedRecipes.length}`}
              onPress={() => router.push("/(tabs)/recipes" as any)}
            />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.settingsCard}>
            <SettingRow
              icon="refresh"
              label="Reset scan counter"
              onPress={handleResetScans}
            />
            <View style={styles.divider} />
            <SettingRow
              icon="delete"
              label="Clear pantry"
              onPress={handleClearPantry}
              danger
            />
          </View>
        </View>

        {/* App info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>FridgeAI v1.0.0</Text>
          <Text style={styles.appInfoText}>Made with ❤️ for home cooks</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 20,
  },
  header: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: GREEN + "18",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: GREEN + "40",
    marginBottom: 4,
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  userSub: {
    fontSize: 14,
    color: MUTED,
  },
  proBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: GREEN + "18",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: GREEN + "40",
  },
  proBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  proBannerTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  proBannerSub: {
    fontSize: 12,
    color: MUTED,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: SURFACE,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2A2A2A",
    gap: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  statLabel: {
    fontSize: 11,
    color: MUTED,
    textAlign: "center",
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: MUTED,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  settingsCard: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2A2A2A",
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: GREEN + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  settingIconDanger: {
    backgroundColor: "#F87171" + "18",
  },
  settingLabel: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  settingLabelDanger: {
    color: "#F87171",
  },
  settingValue: {
    fontSize: 14,
    color: MUTED,
  },
  divider: {
    height: 1,
    backgroundColor: "#2A2A2A",
    marginLeft: 60,
  },
  appInfo: {
    alignItems: "center",
    gap: 4,
    paddingTop: 8,
  },
  appInfoText: {
    fontSize: 12,
    color: "#333",
  },
});
