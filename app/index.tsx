import { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "@/lib/app-context";
import { STORAGE_KEYS } from "@/lib/app-context";
import * as Haptics from "expo-haptics";

const { width, height } = Dimensions.get("window");

export default function FirstLaunchScreen() {
  const router = useRouter();
  const { dispatch } = useApp();

  // Check if user has already launched — redirect to tabs
  useEffect(() => {
    async function checkLaunched() {
      const hasLaunched = await AsyncStorage.getItem(STORAGE_KEYS.HAS_LAUNCHED);
      const isGuest = await AsyncStorage.getItem(STORAGE_KEYS.IS_GUEST);
      if (hasLaunched === "true") {
        router.replace("/(tabs)");
      }
    }
    checkLaunched();
  }, []);

  const handleGuest = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch({ type: "SET_USER", payload: { isGuest: true, userName: "FridgeAI User" } });
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_LAUNCHED, "true");
    await AsyncStorage.setItem(STORAGE_KEYS.IS_GUEST, "true");
    router.replace("/(tabs)");
  };

  const handleGoogle = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // For now, treat as guest with a generic name — real OAuth can be wired later
    dispatch({ type: "SET_USER", payload: { isGuest: false, userName: "FridgeAI User" } });
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_LAUNCHED, "true");
    await AsyncStorage.setItem(STORAGE_KEYS.IS_GUEST, "false");
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0a1a00", "#000000"]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Logo area */}
      <View style={styles.logoArea}>
        <View style={styles.logoCircle}>
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.appName}>FridgeAI</Text>
        <Text style={styles.tagline}>Snap your fridge. Get real meals.</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonArea}>
        <TouchableOpacity
          style={styles.googleButton}
          onPress={handleGoogle}
          activeOpacity={0.85}
        >
          <Text style={styles.googleIcon}>G</Text>
          <Text style={styles.googleText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={handleGuest}
          activeOpacity={0.85}
        >
          <Text style={styles.guestText}>Continue as Guest</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Guest users get 3 free fridge scans.{"\n"}Sign in to keep your data across devices.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 100,
    paddingBottom: 60,
    paddingHorizontal: 24,
  },
  logoArea: {
    alignItems: "center",
    gap: 16,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: "#1A1A1A",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2A2A2A",
    overflow: "hidden",
  },
  logoImage: {
    width: 100,
    height: 100,
  },
  appName: {
    fontSize: 42,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    color: "#9BA1A6",
    textAlign: "center",
    lineHeight: 26,
  },
  buttonArea: {
    width: "100%",
    gap: 14,
    alignItems: "center",
  },
  googleButton: {
    width: "100%",
    height: 56,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: "800",
    color: "#4285F4",
  },
  googleText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111111",
  },
  guestButton: {
    width: "100%",
    height: 56,
    backgroundColor: "transparent",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#2A2A2A",
    alignItems: "center",
    justifyContent: "center",
  },
  guestText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  disclaimer: {
    fontSize: 13,
    color: "#9BA1A6",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
  },
});
