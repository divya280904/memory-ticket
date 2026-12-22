import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  FlatList,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { getAITemplates, deleteAITemplate } from "../../utils/api";
import { AITemplate } from "../../types/ai";

export default function AIStudioScreen() {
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
            <Text style={styles.applyButtonText}>Apply</Text>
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
        <Text style={styles.smallTitle}>AI STUDIO</Text>
        <Text style={styles.title}>Create Magic</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* CARDS */}
        <Pressable
          style={styles.toolCard}
          onPress={() => router.push("/ai-generator")}
        >
          <View style={styles.toolIconContainer}>
            <Text style={styles.toolEmoji}>✨</Text>
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>AI Ticket Designer</Text>
            <Text style={styles.toolDesc}>
              Create a beautiful ticket design from your memory.
            </Text>
            <View style={styles.toolButton}>
              <Text style={styles.toolButtonText}>Generate Design</Text>
              <Ionicons name="chevron-forward" size={16} color="#6C63FF" />
            </View>
          </View>
        </Pressable>

        <Pressable style={styles.toolCard} onPress={() => router.push("/ticket-customize")}>
          <View style={styles.toolIconContainer}>
            <Text style={styles.toolEmoji}>✍️</Text>
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>Enhance Memory</Text>
            <Text style={styles.toolDesc}>
              Turn your thoughts into a beautiful memory.
            </Text>
            <View style={styles.toolButton}>
              <Text style={styles.toolButtonText}>Enhance</Text>
              <Ionicons name="chevron-forward" size={16} color="#6C63FF" />
            </View>
          </View>
        </Pressable>

        <Pressable style={styles.toolCard} onPress={() => router.push("/ticket-customize")}>
          <View style={styles.toolIconContainer}>
            <Text style={styles.toolEmoji}>💡</Text>
          </View>
          <View style={styles.toolContent}>
            <Text style={styles.toolTitle}>AI Title Ideas</Text>
            <Text style={styles.toolDesc}>
              Get creative title ideas for your memory.
            </Text>
            <View style={styles.toolButton}>
              <Text style={styles.toolButtonText}>Suggest Titles</Text>
              <Ionicons name="chevron-forward" size={16} color="#6C63FF" />
            </View>
          </View>
        </Pressable>

        {/* MY AI TEMPLATES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My AI Templates</Text>
          <Pressable onPress={() => router.push("/ai-templates")}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <Text style={styles.loadingText}>Loading templates...</Text>
        ) : templates.length > 0 ? (
          <FlatList
            horizontal
            data={templates}
            keyExtractor={(item, index) => item.id || String(index)}
            renderItem={renderTemplateCard}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.templatesList}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No AI templates yet</Text>
            <Pressable style={styles.emptyButton} onPress={() => router.push("/ai-generator")}>
              <Text style={styles.emptyButtonText}>Generate Template ✨</Text>
            </Pressable>
          </View>
        )}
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  smallTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#8D70FF",
    letterSpacing: 1.5,
  },
  title: {
    marginTop: 4,
    fontSize: 27,
    fontWeight: "700",
    color: "#222222",
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  toolCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  toolIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#F4F2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  toolEmoji: {
    fontSize: 28,
  },
  toolContent: {
    flex: 1,
  },
  toolTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
    marginBottom: 4,
  },
  toolDesc: {
    fontSize: 13,
    color: "#777",
    marginBottom: 12,
    lineHeight: 18,
  },
  toolButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  toolButtonText: {
    color: "#6C63FF",
    fontSize: 14,
    fontWeight: "700",
    marginRight: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6C63FF",
  },
  loadingText: {
    color: "#999",
    marginTop: 20,
    textAlign: "center",
  },
  templatesList: {
    paddingBottom: 20,
  },
  templateCard: {
    width: 220,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginRight: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  templatePreview: {
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    position: "relative",
  },
  templatePreviewTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  templatePreviewAccent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  templateInfo: {
    padding: 16,
  },
  templateName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 4,
  },
  templateDesc: {
    fontSize: 12,
    color: "#777",
    marginBottom: 8,
  },
  templateLayout: {
    fontSize: 11,
    color: "#999",
    fontWeight: "600",
    marginBottom: 12,
    textTransform: "uppercase",
  },
  templateActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  applyButton: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyButtonText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
  },
  deleteButton: {
    padding: 8,
    backgroundColor: "#FFF0F3",
    borderRadius: 8,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginTop: 10,
  },
  emptyText: {
    fontSize: 16,
    color: "#777",
    marginBottom: 16,
  },
  emptyButton: {
    backgroundColor: "#6C63FF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
});
