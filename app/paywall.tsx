import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

const FEATURES = [
  { icon: "camera-alt", text: "Unlimited fridge scans" },
  { icon: "restaurant", text: "AI-powered recipe generation" },
  { icon: "kitchen", text: "Unlimited pantry items" },
  { icon: "bookmark", text: "Save unlimited recipes" },
  { icon: "workspace-premium", text: "Priority AI processing" },
];

const PLANS = [
  {
    id: "monthly",
    label: "Monthly",
    price: "$4.99",
    period: "/ month",
    badge: null,
  },
  {
    id: "yearly",
    label: "Yearly",
    price: "$29.99",
    period: "/ year",
    badge: "Save 50%",
  },
];

export default function PaywallScreen() {
  const router = useRouter();
  const { dispatch } = useApp();
  const [selectedPlan, setSelectedPlan] = React.useState("yearly");

  const handleSubscribe = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // In production, integrate with RevenueCat / StoreKit
    // For now, simulate upgrade
    dispatch({ type: "SET_PRO", payload: true });
    router.back();
  };

  return (
    <ScreenContainer containerClassName="bg-background" edges={["top", "left", "right", "bottom"]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Close button */}
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="close" size={22} color={MUTED} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.crownCircle}>
            <MaterialIcons name="workspace-premium" size={40} color={GREEN} />
          </View>
          <Text style={styles.title}>FridgeAI Pro</Text>
          <Text style={styles.subtitle}>
            Unlock unlimited scans and AI-powered recipes
          </Text>
        </View>

        {/* Features */}
        <View style={styles.featuresCard}>
          {FEATURES.map((feature, idx) => (
            <View key={idx} style={styles.featureRow}>
              <View style={styles.featureCheck}>
                <MaterialIcons name="check" size={16} color={GREEN} />
              </View>
              <Text style={styles.featureText}>{feature.text}</Text>
            </View>
          ))}
        </View>

        {/* Plan selector */}
        <View style={styles.plansRow}>
          {PLANS.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={[
                styles.planCard,
                selectedPlan === plan.id && styles.planCardSelected,
              ]}
              onPress={() => {
                setSelectedPlan(plan.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              activeOpacity={0.85}
            >
              {plan.badge && (
                <View style={styles.planBadge}>
                  <Text style={styles.planBadgeText}>{plan.badge}</Text>
                </View>
              )}
              <Text style={styles.planLabel}>{plan.label}</Text>
              <Text style={styles.planPrice}>{plan.price}</Text>
              <Text style={styles.planPeriod}>{plan.period}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Subscribe button */}
        <TouchableOpacity
          style={styles.subscribeButton}
          onPress={handleSubscribe}
          activeOpacity={0.85}
        >
          <MaterialIcons name="workspace-premium" size={20} color="#FFFFFF" />
          <Text style={styles.subscribeText}>Start Free Trial</Text>
        </TouchableOpacity>

        {/* Legal */}
        <Text style={styles.legalText}>
          7-day free trial, then billed as selected. Cancel anytime. By subscribing, you agree to our Terms of Service and Privacy Policy.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

// Need React import for useState
import React from "react";

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 20,
  },
  closeButton: {
    alignSelf: "flex-end",
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SURFACE,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  crownCircle: {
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
  title: {
    fontSize: 30,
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
  featuresCard: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: GREEN + "20",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureText: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "500",
  },
  plansRow: {
    flexDirection: "row",
    gap: 12,
  },
  planCard: {
    flex: 1,
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 4,
    borderWidth: 2,
    borderColor: "#2A2A2A",
    position: "relative",
  },
  planCardSelected: {
    borderColor: GREEN,
    backgroundColor: GREEN + "10",
  },
  planBadge: {
    position: "absolute",
    top: -10,
    backgroundColor: GREEN,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  planBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  planLabel: {
    fontSize: 14,
    color: MUTED,
    fontWeight: "500",
    marginTop: 8,
  },
  planPrice: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  planPeriod: {
    fontSize: 12,
    color: MUTED,
  },
  subscribeButton: {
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
  subscribeText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  legalText: {
    fontSize: 11,
    color: "#444",
    textAlign: "center",
    lineHeight: 16,
  },
});
