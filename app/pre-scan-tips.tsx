import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

const TIPS = [
  {
    icon: "door-front" as const,
    fallbackIcon: "open-in-full" as const,
    title: "Open both fridge doors fully",
    desc: "Give the camera a clear view of all shelves",
  },
  {
    icon: "visibility" as const,
    fallbackIcon: "visibility" as const,
    title: "Make sure all items are visible",
    desc: "Move items to the front so nothing is hidden",
  },
  {
    icon: "wb-sunny" as const,
    fallbackIcon: "wb-sunny" as const,
    title: "Good lighting helps",
    desc: "Turn on the kitchen light for best results",
  },
];

export default function PreScanTipsScreen() {
  const router = useRouter();

  const handleScan = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace("/camera" as any);
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={["top", "left", "right", "bottom"]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="kitchen" size={36} color={GREEN} />
          </View>
          <Text style={styles.title}>Get the best scan</Text>
          <Text style={styles.subtitle}>Follow these tips for accurate ingredient detection</Text>
        </View>

        {/* Tips */}
        <View style={styles.tipsContainer}>
          {TIPS.map((tip, index) => (
            <View key={index} style={styles.tipRow}>
              <View style={styles.tipIconWrap}>
                <MaterialIcons name={tip.fallbackIcon} size={22} color={GREEN} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.tipTitle}>{tip.title}</Text>
                <Text style={styles.tipDesc}>{tip.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity style={styles.scanButton} onPress={handleScan} activeOpacity={0.85}>
          <MaterialIcons name="camera-alt" size={22} color="#FFFFFF" />
          <Text style={styles.scanButtonText}>Got it, scan now</Text>
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
    justifyContent: "space-between",
  },
  header: {
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: GREEN + "18",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: MUTED,
    textAlign: "center",
    lineHeight: 22,
  },
  tipsContainer: {
    gap: 16,
    flex: 1,
    justifyContent: "center",
    paddingVertical: 32,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  tipIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: GREEN + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  tipDesc: {
    fontSize: 13,
    color: MUTED,
    lineHeight: 18,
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
  scanButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cancelButton: {
    alignItems: "center",
    paddingVertical: 16,
  },
  cancelText: {
    fontSize: 15,
    color: MUTED,
  },
});
