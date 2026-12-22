import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import TicketTemplate from "../components/TicketTemplates";
import { saveAITemplate } from "../utils/api";
import { AITemplate } from "../types/ai";

export default function AIPreviewScreen() {
  const params = useLocalSearchParams<{ template: string }>();
  const aiTemplate: AITemplate | null = params.template ? JSON.parse(params.template) : null;

  const [isSaving, setIsSaving] = useState(false);

  if (!aiTemplate) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Template data is missing.</Text>
        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.primaryButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  // Map AI template format to the CustomTemplate format expected by TicketTemplate
  const customTemplateFormat = {
    id: aiTemplate.id || "temp-id",
    name: aiTemplate.name,
    type: "custom" as const,
    background: {
      type: "solid" as const,
      color: aiTemplate.backgroundColor,
    },
    accentColor: aiTemplate.accentColor,
    layout: {
      // Basic heuristic to map 'layout' to 'photoPosition' if needed by CustomTemplate
      photoPosition: aiTemplate.layout === "collage" ? "grid" : "top",
    },
    elements: {
      date: aiTemplate.elements?.showDate ?? true,
      location: aiTemplate.elements?.showLocation ?? true,
      story: aiTemplate.elements?.showStory ?? true,
      barcode: aiTemplate.elements?.showBarcode ?? true,
    },
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await saveAITemplate(aiTemplate);
      Alert.alert("Success", "Template saved successfully!", [
        {
          text: "OK",
          onPress: () => {
            // Keep user on the screen to let them "Use This Design"
          },
        },
      ]);
    } catch (error: any) {
      console.error(error);
      Alert.alert("Error", error.message || "Failed to save template.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUseDesign = () => {
    router.push({
      pathname: "/ticket-customize",
      params: {
        template: "custom",
        customTemplate: JSON.stringify(aiTemplate),
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </Pressable>
        <Text style={styles.headerTitle}>Your AI Design</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>
          Here is the personalized design crafted by our AI.
        </Text>

        <View style={styles.previewContainer}>
          <TicketTemplate
            template="custom"
            customTemplate={customTemplateFormat as any}
            title={aiTemplate.name || "A Beautiful Memory"}
            location="Paris, France"
            date="Aug 12, 2026"
            story={aiTemplate.description || "Every moment is a fresh beginning."}
            photos={[]} // Pass empty to show placeholders
          />
        </View>

        <View style={styles.actionsContainer}>
          <Pressable style={styles.primaryButton} onPress={handleUseDesign}>
            <Ionicons name="color-wand-outline" size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Use This Design</Text>
          </Pressable>

          <Pressable style={styles.secondaryButton} onPress={handleSave} disabled={isSaving}>
            <Ionicons name="bookmark-outline" size={20} color="#6C63FF" />
            <Text style={styles.secondaryButtonText}>
              {isSaving ? "Saving..." : "Save Template"}
            </Text>
          </Pressable>

          <Pressable style={styles.tertiaryButton} onPress={() => router.back()}>
            <Text style={styles.tertiaryButtonText}>Generate Again</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  previewContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  actionsContainer: {
    gap: 16,
  },
  primaryButton: {
    backgroundColor: "#6C63FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: 28,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: "#F4F2FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: 28,
  },
  secondaryButtonText: {
    color: "#6C63FF",
    fontSize: 16,
    fontWeight: "800",
    marginLeft: 8,
  },
  tertiaryButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 56,
  },
  tertiaryButtonText: {
    color: "#999",
    fontSize: 15,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: "#222",
    marginBottom: 20,
  },
});
