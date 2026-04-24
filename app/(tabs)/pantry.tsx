import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useApp } from "@/lib/app-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Haptics from "expo-haptics";

const GREEN = "#639922";
const SURFACE = "#1A1A1A";
const MUTED = "#9BA1A6";

export default function PantryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ confirmed?: string; count?: string }>();
  const { state, dispatch } = useApp();
  const [newItem, setNewItem] = useState("");
  const [addingManual, setAddingManual] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmedCount, setConfirmedCount] = useState(0);

  useEffect(() => {
    if (params.confirmed === "true" && params.count) {
      setConfirmedCount(parseInt(params.count, 10));
      setShowConfirmation(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const timer = setTimeout(() => setShowConfirmation(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [params.confirmed, params.count]);

  const handleScanPantry = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/pantry-scan-tips" as any);
  };

  const handleAddManual = () => {
    const trimmed = newItem.trim().toLowerCase();
    if (!trimmed) return;
    if (state.pantryItems.includes(trimmed)) {
      Alert.alert("Already in pantry", `"${trimmed}" is already saved.`);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch({ type: "ADD_PANTRY_ITEM", payload: trimmed });
    setNewItem("");
    setAddingManual(false);
  };

  const handleRemoveItem = (item: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch({ type: "REMOVE_PANTRY_ITEM", payload: item });
  };

  const isEmpty = state.pantryItems.length === 0;

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Pantry</Text>
        <Text style={styles.subtitle}>
          {isEmpty ? "Scan or add your staples" : `${state.pantryItems.length} items saved`}
        </Text>
      </View>

      {/* Confirmation banner */}
      {showConfirmation && (
        <View style={styles.confirmationBanner}>
          <MaterialIcons name="check-circle" size={20} color={GREEN} />
          <Text style={styles.confirmationText}>
            Pantry updated — {confirmedCount} items saved
          </Text>
        </View>
      )}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isEmpty ? (
          /* Empty state */
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <MaterialIcons name="kitchen" size={56} color="#2A2A2A" />
            </View>
            <Text style={styles.emptyTitle}>Your pantry is empty</Text>
            <Text style={styles.emptyText}>
              Scan your pantry to save your staples — oils, spices, pasta, and more
            </Text>
            <View style={styles.emptyButtons}>
              <TouchableOpacity
                style={styles.scanPantryButton}
                onPress={handleScanPantry}
                activeOpacity={0.85}
              >
                <MaterialIcons name="camera-alt" size={18} color="#FFFFFF" />
                <Text style={styles.scanPantryText}>Scan Pantry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addManualButton}
                onPress={() => setAddingManual(true)}
                activeOpacity={0.85}
              >
                <MaterialIcons name="add" size={18} color={GREEN} />
                <Text style={styles.addManualText}>Add manually</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Pantry items */
          <View>
            {/* Action buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.scanSmallButton}
                onPress={handleScanPantry}
                activeOpacity={0.85}
              >
                <MaterialIcons name="camera-alt" size={16} color="#FFFFFF" />
                <Text style={styles.scanSmallText}>Scan Pantry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addSmallButton}
                onPress={() => setAddingManual(true)}
                activeOpacity={0.85}
              >
                <MaterialIcons name="add" size={16} color={GREEN} />
                <Text style={styles.addSmallText}>Add item</Text>
              </TouchableOpacity>
            </View>

            {/* Tags */}
            <View style={styles.tagsWrap}>
              {state.pantryItems.map((item) => (
                <View key={item} style={styles.tag}>
                  <Text style={styles.tagText}>{item}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveItem(item)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <MaterialIcons name="close" size={14} color={GREEN} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Info note */}
            <View style={styles.infoNote}>
              <MaterialIcons name="info" size={14} color={MUTED} />
              <Text style={styles.infoText}>
                Pantry items are combined with fridge ingredients when generating recipes
              </Text>
            </View>
          </View>
        )}

        {/* Manual add input */}
        {addingManual && (
          <View style={styles.manualInputCard}>
            <Text style={styles.manualInputLabel}>Add pantry item</Text>
            <View style={styles.manualInputRow}>
              <TextInput
                style={styles.manualInput}
                value={newItem}
                onChangeText={setNewItem}
                placeholder="e.g., olive oil, pasta, garlic..."
                placeholderTextColor={MUTED}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleAddManual}
              />
              <TouchableOpacity style={styles.addConfirmBtn} onPress={handleAddManual}>
                <MaterialIcons name="check" size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelInputBtn}
                onPress={() => {
                  setAddingManual(false);
                  setNewItem("");
                }}
              >
                <MaterialIcons name="close" size={18} color={MUTED} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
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
  confirmationBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: GREEN + "18",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: GREEN + "40",
  },
  confirmationText: {
    fontSize: 14,
    color: GREEN,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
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
    maxWidth: 280,
  },
  emptyButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  scanPantryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: GREEN,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  scanPantryText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  addManualButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: SURFACE,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  addManualText: {
    fontSize: 15,
    fontWeight: "600",
    color: GREEN,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  scanSmallButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: GREEN,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  scanSmallText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  addSmallButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: SURFACE,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  addSmallText: {
    fontSize: 14,
    fontWeight: "600",
    color: GREEN,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: GREEN + "18",
    borderWidth: 1,
    borderColor: GREEN + "40",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  tagText: {
    fontSize: 14,
    color: GREEN,
    fontWeight: "500",
  },
  infoNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: SURFACE,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  infoText: {
    fontSize: 13,
    color: MUTED,
    flex: 1,
    lineHeight: 18,
  },
  manualInputCard: {
    backgroundColor: SURFACE,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#2A2A2A",
    gap: 12,
  },
  manualInputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  manualInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  manualInput: {
    flex: 1,
    height: 44,
    backgroundColor: "#111",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
  addConfirmBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelInputBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#2A2A2A",
  },
});
