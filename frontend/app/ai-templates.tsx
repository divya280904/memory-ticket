import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { getAITemplates, deleteAITemplate } from "../utils/api";
import { AITemplate } from "../types/ai";

export default function AITemplatesScreen() {
  const [templates, setTemplates] = useState<AITemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const data = await getAITemplates();
      setTemplates(data || []);
    } catch (error) {
      console.error("Failed to fetch templates:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTemplates();
    }, [])
  );

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Template",
      "Are you sure you want to delete this AI template?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAITemplate(id);
              setTemplates((prev) => prev.filter((t) => t.id !== id));
            } catch (error) {
              Alert.alert("Error", "Could not delete template");
            }
          },
        },
      ]
    );
  };

  const handleApply = (template: AITemplate) => {
    router.push({
      pathname: "/ticket-customize",
      params: {
        template: "custom",
        customTemplate: JSON.stringify(template),
      },
    });
  };

  const renderTemplateCard = ({ item }: { item: AITemplate }) => (
    <View style={styles.templateCard}>
      <View
        style={[
          styles.templatePreview,
          { backgroundColor: item.backgroundColor },
        ]}
      >
        <Text style={[styles.templatePreviewTitle, { color: item.textColor }]}>
          {item.name}
        </Text>
        <View
          style={[styles.templatePreviewAccent, { backgroundColor: item.accentColor }]}
        />
      </View>
      <View style={styles.templateInfo}>
        <Text style={styles.templateName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.templateDesc} numberOfLines={2}>
          {item.description || "No description"}
        </Text>
        <Text style={styles.templateLayout}>Layout: {item.layout}</Text>

        <View style={styles.templateActions}>
          <Pressable style={styles.applyButton} onPress={() => handleApply(item)}>
            <Text style={styles.applyButtonText}>Use Template</Text>
          </Pressable>
          <Pressable
            style={styles.deleteButton}
            onPress={() => item.id && handleDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={18} color="#FF4D6D" />
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111" />
        </Pressable>
        <Text style={styles.headerTitle}>My AI Templates</Text>
        <View style={styles.backButton} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C63FF" />
          <Text style={styles.loadingText}>Loading your templates...</Text>
        </View>
      ) : (
        <FlatList
          data={templates}
          keyExtractor={(item, index) => item.id || String(index)}
          renderItem={renderTemplateCard}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>✨</Text>
              <Text style={styles.emptyTitle}>No AI templates yet</Text>
              <Text style={styles.emptyText}>
                Create your first personalized design
              </Text>
              <Pressable
                style={styles.emptyButton}
                onPress={() => router.push("/ai-generator")}
              >
                <Text style={styles.emptyButtonText}>Generate Template</Text>
              </Pressable>
            </View>
          }
        />
      )}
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
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#999",
    marginTop: 12,
  },
  templateCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginBottom: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  templatePreview: {
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    position: "relative",
  },
  templatePreviewTitle: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  templatePreviewAccent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 6,
  },
  templateInfo: {
    padding: 20,
  },
  templateName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
    marginBottom: 6,
  },
  templateDesc: {
    fontSize: 14,
    color: "#777",
    marginBottom: 12,
  },
  templateLayout: {
    fontSize: 12,
    color: "#999",
    fontWeight: "600",
    marginBottom: 16,
    textTransform: "uppercase",
  },
  templateActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  applyButton: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  applyButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
  deleteButton: {
    padding: 10,
    backgroundColor: "#FFF0F3",
    borderRadius: 12,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: "#777",
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  emptyButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 15,
  },
});
