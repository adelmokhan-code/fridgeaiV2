import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";
const MUTED = "#9BA1A6";

export default function NoFridgeDetectedScreen() {
  const router = useRouter();

  const handleTryAgain = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace("/camera" as any);
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={["top", "left", "right", "bottom"]}>
      <View style={styles.container}>
        {/* Icon */}
        <View style={styles.iconCircle}>
          <MaterialIcons name="kitchen" size={64} color="#2A2A2A" />
        </View>

        {/* Text */}
        <Text style={styles.title}>No fridge detected</Text>
        <Text style={styles.subtitle}>
          Open your fridge fully and point the camera inside
        </Text>

        {/* Tips */}
        <View style={styles.tipsBox}>
          <View style={styles.tipRow}>
            <MaterialIcons name="open-in-full" size={18} color={GREEN} />
            <Text style={styles.tipText}>Open both doors completely</Text>
          </View>
          <View style={styles.tipRow}>
            <MaterialIcons name="wb-sunny" size={18} color={GREEN} />
            <Text style={styles.tipText}>Ensure good lighting</Text>
          </View>
          <View style={styles.tipRow}>
            <MaterialIcons name="center-focus-strong" size={18} color={GREEN} />
            <Text style={styles.tipText}>Point camera directly at the fridge interior</Text>
          </View>
        </View>

        {/* Try Again */}
        <TouchableOpacity style={styles.tryAgainButton} onPress={handleTryAgain} activeOpacity={0.85}>
          <MaterialIcons name="refresh" size={20} color="#FFFFFF" />
          <Text style={styles.tryAgainText}>Try again</Text>
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.replace("/(tabs)" as any)}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelText}>Go home</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 20,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2A2A2A",
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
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
  tipsBox: {
    width: "100%",
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tipText: {
    fontSize: 14,
    color: "#FFFFFF",
    flex: 1,
  },
  tryAgainButton: {
    width: "100%",
    backgroundColor: GREEN,
    height: 56,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 8,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  tryAgainText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cancelButton: {
    paddingVertical: 12,
  },
  cancelText: {
    fontSize: 15,
    color: MUTED,
  },
});
