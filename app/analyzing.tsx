import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  runOnJS,
} from "react-native-reanimated";
import { useApp } from "@/lib/app-context";
import { trpc } from "@/lib/trpc";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";

const FRIDGE_STEPS = [
  "Opening fridge...",
  "Spotting ingredients...",
  "Building your recipes...",
];

const PANTRY_STEPS = [
  "Reading your pantry...",
  "Identifying items...",
  "Saving your staples...",
];

export default function AnalyzingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ photoUri?: string; mode?: string }>();
  const isPantryMode = params.mode === "pantry";
  const steps = isPantryMode ? PANTRY_STEPS : FRIDGE_STEPS;

  const [currentStep, setCurrentStep] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const opacity = useSharedValue(0);
  const { state, dispatch } = useApp();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef(false);

  const analyzeMutation = trpc.analyzeImage.useMutation();
  const generateRecipesMutation = trpc.generateRecipes.useMutation();

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  // Animate text steps
  useEffect(() => {
    let stepIndex = 0;

    function showStep(index: number) {
      if (index >= steps.length) return;
      setCurrentStep(index);
      opacity.value = withSequence(
        withTiming(1, { duration: 400 }),
        withTiming(1, { duration: 1600 }),
        withTiming(0, { duration: 400 })
      );
      if (index < steps.length - 1) {
        setTimeout(() => showStep(index + 1), 2400);
      } else {
        // Keep last step visible
        setTimeout(() => {
          opacity.value = withTiming(1, { duration: 300 });
        }, 2400);
      }
    }

    showStep(0);
  }, []);

  // 15-second timeout
  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      if (!doneRef.current) {
        setTimedOut(true);
      }
    }, 15000);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Run AI analysis
  useEffect(() => {
    if (!params.photoUri) {
      // Demo mode — simulate with mock data
      simulateAnalysis();
      return;
    }
    runAnalysis();
  }, []);

  async function simulateAnalysis() {
    await new Promise((r) => setTimeout(r, 3000));
    if (doneRef.current) return;
    doneRef.current = true;

    if (isPantryMode) {
      const mockPantryItems = ["olive oil", "garlic", "pasta", "salt", "pepper", "paprika", "cumin"];
      mockPantryItems.forEach((item) => dispatch({ type: "ADD_PANTRY_ITEM", payload: item }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace({
        pathname: "/(tabs)/pantry" as any,
        params: { confirmed: "true", count: mockPantryItems.length.toString() },
      });
    } else {
      const mockIngredients = ["chicken breast", "eggs", "cheddar cheese", "milk", "butter", "onion", "garlic"];
      dispatch({ type: "SET_CURRENT_INGREDIENTS", payload: mockIngredients });
      dispatch({ type: "INCREMENT_SCAN" });
      router.replace({
        pathname: "/ingredient-review" as any,
        params: { ingredients: JSON.stringify(mockIngredients) },
      });
    }
  }

  async function runAnalysis() {
    try {
      console.log("[Client] Starting analysis with photoUri:", params.photoUri);
      console.log("[Client] Mode:", isPantryMode ? "pantry" : "fridge");
      
      const result = await analyzeMutation.mutateAsync({
        photoUri: params.photoUri!,
        mode: isPantryMode ? "pantry" : "fridge",
      });

      console.log("[Client] Analysis result:", result);

      if (doneRef.current) return;
      doneRef.current = true;

      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      if (isPantryMode) {
        const items: string[] = result.ingredients || [];
        items.forEach((item) => dispatch({ type: "ADD_PANTRY_ITEM", payload: item }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace({
          pathname: "/(tabs)/pantry" as any,
          params: { confirmed: "true", count: items.length.toString() },
        });
      } else {
        const ingredients: string[] = result.ingredients || [];
        console.log("[Client] Fridge ingredients:", ingredients);
        if (ingredients.length === 0) {
          console.log("[Client] No ingredients detected, showing no-fridge screen");
          router.replace("/no-fridge-detected" as any);
          return;
        }
        dispatch({ type: "SET_CURRENT_INGREDIENTS", payload: ingredients });
        dispatch({ type: "INCREMENT_SCAN" });
        router.replace({
          pathname: "/ingredient-review" as any,
          params: { ingredients: JSON.stringify(ingredients) },
        });
      }
    } catch (err) {
      if (!doneRef.current) {
        console.error("[Client] Analysis error:", err);
        console.error("[Client] Error type:", err instanceof Error ? err.message : String(err));
        // Fall back to simulation
        console.log("[Client] Falling back to mock simulation");
        simulateAnalysis();
      }
    }
  }

  if (timedOut) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Taking too long</Text>
        <Text style={styles.errorText}>
          The analysis is taking longer than expected. Please try again.
        </Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            doneRef.current = false;
            setTimedOut(false);
            setCurrentStep(0);
            runAnalysis();
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelLink}
          onPress={() => router.replace("/(tabs)" as any)}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelLinkText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Spinner */}
      <View style={styles.spinnerWrap}>
        <ActivityIndicator size="large" color={GREEN} />
        <View style={styles.spinnerRing} />
      </View>

      {/* Animated step text */}
      <Animated.View style={[styles.stepTextWrap, animatedStyle]}>
        <Text style={styles.stepText}>{steps[currentStep]}</Text>
      </Animated.View>

      <Text style={styles.subText}>
        {isPantryMode ? "Scanning your pantry..." : "Analyzing your fridge..."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    paddingHorizontal: 32,
  },
  spinnerWrap: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  spinnerRing: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: GREEN + "30",
  },
  stepTextWrap: {
    alignItems: "center",
  },
  stepText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subText: {
    fontSize: 14,
    color: "#9BA1A6",
    textAlign: "center",
  },
  errorIcon: {
    fontSize: 48,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
  errorText: {
    fontSize: 15,
    color: "#9BA1A6",
    textAlign: "center",
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: GREEN,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  retryText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cancelLink: {
    paddingVertical: 12,
  },
  cancelLinkText: {
    fontSize: 15,
    color: "#9BA1A6",
  },
});
