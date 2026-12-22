import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Share,
} from "react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";

import TicketTemplate from "@/components/TicketTemplates";
import { Memory } from "@/types/memory";
import { getTicketFromServer, deleteTicketFromServer } from "../../utils/api";
import { useTheme } from "../../context/ThemeContext";

export default function MemoryDetailScreen() {
  const { theme } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ticketRef = useRef<View>(null);

  const [memory, setMemory] = useState<Memory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMemory();
  }, [id]);

  const loadMemory = async () => {
    try {
      const foundMemory = await getTicketFromServer(id);

      setMemory(foundMemory || null);
    } catch (error) {
      console.error("Error loading memory:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!memory) return;

    Alert.alert(
      "Delete Memory",
      "Are you sure you want to delete this memory ticket?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: deleteMemory,
        },
      ]
    );
  };

  const deleteMemory = async () => {
    if (!memory) return;

    try {
      await deleteTicketFromServer(memory.id);

      router.back();
    } catch (error) {
      console.error("Delete memory error:", error);

      Alert.alert(
        "Error",
        "Unable to delete this memory."
      );
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator
          size="large"
          color={theme.primary}
        />
      </View>
    );
  }

  if (!memory) {
    return (
      <View style={[styles.notFoundContainer, { backgroundColor: theme.background }]}>
        <Text style={styles.notFoundEmoji}>🎟️</Text>
        <Text style={[styles.notFoundTitle, { color: theme.text }]}>Memory not found</Text>
        <Pressable style={[styles.backButton, { backgroundColor: theme.primary }]} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Pressable style={[styles.iconButton, { backgroundColor: theme.card, shadowColor: theme.icon }]} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={23} color={theme.icon} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: theme.text }]}>Memory Ticket</Text>

        <Pressable style={[styles.iconButton, { backgroundColor: theme.card, shadowColor: theme.icon }]} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={21} color="#E53935" />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Ticket */}

        <View style={styles.ticketWrapper} ref={ticketRef} collapsable={false}>
          <TicketTemplate
            template={memory.template}
            photos={memory.photos || []}
            title={memory.title}
            location={memory.location}
            date={memory.date}
            time={memory.time}
            story={memory.story}
            color={memory.color}
            customTemplate={memory.customTemplate}
          />
        </View>

        {/* Memory information */}

        <View style={[styles.infoCard, { backgroundColor: theme.card, shadowColor: theme.icon }]}>
          <Text style={[styles.infoTitle, { color: theme.text }]}>{memory.title}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color={theme.primary} />
            <Text style={[styles.infoText, { color: theme.textMuted }]}>{memory.date}</Text>
          </View>

          {memory.time ? (
            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={18} color={theme.primary} />
              <Text style={[styles.infoText, { color: theme.textMuted }]}>{memory.time}</Text>
            </View>
          ) : null}

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={theme.primary} />
            <Text style={[styles.infoText, { color: theme.textMuted }]}>{memory.location}</Text>
          </View>

          {memory.story ? (
            <View style={styles.storyContainer}>
              <Text style={[styles.storyLabel, { color: theme.textMuted }]}>Your Memory</Text>
              <Text style={[styles.story, { color: theme.textMuted }]}>{memory.story}</Text>
            </View>
          ) : null}
        </View>

        {/* Actions */}

        <View style={styles.actions}>
          <Pressable
            style={[styles.editButton, { borderColor: theme.primary, backgroundColor: theme.background }]}
            onPress={() => {
              router.push({
                pathname: "/create-ticket",
                params: {
                  editId: memory.id,
                },
              });
            }}
          >
            <Ionicons name="create-outline" size={20} color={theme.primary} />
            <Text style={[styles.editText, { color: theme.primary }]}>Edit</Text>
          </Pressable>

          <Pressable
            style={[styles.shareButton, { backgroundColor: theme.primary }]}
            onPress={async () => {
              try {
                if (!ticketRef.current) return;
                
                // Capture the ticket as an image
                const uri = await captureRef(ticketRef, {
                  format: "png",
                  quality: 1,
                });

                // Check if sharing is available
                const isAvailable = await Sharing.isAvailableAsync();
                if (isAvailable) {
                  await Sharing.shareAsync(uri, {
                    dialogTitle: `Share ${memory.title}`,
                    mimeType: 'image/png',
                  });
                } else {
                  // Fallback for unsupported platforms
                  await Share.share({
                    message: `Check out my memory ticket: ${memory.title} at ${memory.location}!`,
                    url: `memoryticket://memory/${memory.id}`,
                  });
                }
              } catch (error: any) {
                Alert.alert("Error", error.message);
              }
            }}
          >
            <Ionicons name="share-outline" size={20} color="#FFFFFF" />
            <Text style={styles.shareText}>Share</Text>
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

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F7FC",
  },

  notFoundContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F7FC",
  },

  notFoundEmoji: {
    fontSize: 60,
  },

  notFoundTitle: {
    marginTop: 15,
    fontSize: 20,
    fontWeight: "700",
    color: "#333333",
  },

  backButton: {
    marginTop: 20,
    backgroundColor: "#6C63FF",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  header: {
    paddingTop: 55,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8F7FC",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222222",
  },

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  ticketWrapper: {
    alignItems: "center",
    marginTop: 15,
    marginBottom: 25,
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
  },

  infoTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#222222",
    marginBottom: 15,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  infoText: {
    marginLeft: 10,
    fontSize: 14,
    color: "#555555",
  },

  storyContainer: {
    marginTop: 18,
  },

  storyLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#777777",
    marginBottom: 6,
  },

  story: {
    fontSize: 14,
    lineHeight: 21,
    color: "#555555",
  },

  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },

  editButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
  },

  editText: {
    marginLeft: 8,
    color: "#6C63FF",
    fontSize: 15,
    fontWeight: "700",
  },

  shareButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  shareText: {
    marginLeft: 8,
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});