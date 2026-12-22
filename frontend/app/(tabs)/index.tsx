import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  RefreshControl,
} from "react-native";
import { Memory } from "@/types/memory";
import { getTickets, saveTickets } from "@/utils/storage";
import { getTicketsFromServer, toggleFavoriteTicket } from "../../utils/api";
import { useTheme } from "../../context/ThemeContext";

export default function HomeScreen() {
  const { theme, isDarkMode } = useTheme();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadMemories();
    }, []),
  );

  const loadMemories = async () => {
    try {
      const storedMemories = await getTicketsFromServer();
      setMemories(storedMemories);
    } catch (error) {
      console.error("Error loading memories:", error);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadMemories();
    setIsRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={memories}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: theme.textMuted }]}>Keep your moments forever ✨</Text>
              <Text style={[styles.name, { color: theme.text }]}>My Memories</Text>
            </View>

            <Pressable style={[styles.notificationButton, { backgroundColor: theme.card, shadowColor: theme.icon }]}>
              <Ionicons
                name="notifications-outline"
                size={23}
                color={theme.icon}
              />
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <MemoryCard
            memory={item}
            onFavoriteChange={(id, isFavorite) => {
              setMemories((current) =>
                current.map((ticket) =>
                  ticket.id === id ? { ...ticket, isFavorite } : ticket,
                ),
              );
            }}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🎟️</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No memories yet</Text>
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              Turn your favorite moments into beautiful memory tickets.
            </Text>

            <Pressable
              style={[styles.emptyButton, { backgroundColor: theme.primary }]}
              onPress={() => router.push("/create-ticket")}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={styles.emptyButtonText}>Create Memory</Text>
            </Pressable>
          </View>
        }
      />

      <Pressable
        style={[styles.addButton, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
        onPress={() => router.push("/create-ticket")}
      >
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

function MemoryCard({
  memory,
  onFavoriteChange,
}: {
  memory: Memory;
  onFavoriteChange: (id: string, isFavorite: boolean) => void;
}) {
  const { theme } = useTheme();
  
  const toggleFavorite = async () => {
    try {
      const newFavoriteState = !memory.isFavorite;

      // Update UI immediately
      onFavoriteChange(memory.id, newFavoriteState);

      // Update storage
      await toggleFavoriteTicket(memory.id);
    } catch (error) {
      console.error("Error updating favorite:", error);
    }
  };

  return (
    <Pressable
      style={[styles.card, { backgroundColor: theme.card, shadowColor: theme.icon }]}
      onPress={() => router.push(`/memory/${memory.id}`)}
    >
      <View style={[styles.imagePlaceholder, { backgroundColor: theme.primaryLight }]}>
        {memory.image ? (
          <Image source={{ uri: memory.image }} style={styles.cardImage} />
        ) : (
          <Text style={styles.cardEmoji}>🎟️</Text>
        )}
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{memory.title}</Text>
          <Pressable onPress={toggleFavorite} hitSlop={10}>
            <Ionicons
              name={memory.isFavorite ? "heart" : "heart-outline"}
              size={22}
              color={memory.isFavorite ? "#FF4D6D" : theme.tabIconDefault}
            />
          </Pressable>
        </View>

        <Text style={[styles.date, { color: theme.textMuted }]}>{memory.date}</Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={15} color={theme.primary} />
          <Text style={[styles.location, { color: theme.textMuted }]}>{memory.location}</Text>
        </View>

        <View style={styles.tagsRow}>
          <View style={[styles.tag, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.tagText, { color: theme.primary }]}>{memory.category}</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.tagText, { color: theme.primary }]}>{memory.mood}</Text>
          </View>
        </View>

        <Text style={[styles.description, { color: theme.textMuted }]} numberOfLines={2}>
          {memory.story}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  listContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 100,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  greeting: {
    fontSize: 14,
    color: "#777777",
    marginBottom: 5,
  },

  name: {
    fontSize: 28,
    fontWeight: "700",
    color: "#222222",
  },

  notificationButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 20,

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.08,
    shadowRadius: 10,

    elevation: 3,
  },

  imagePlaceholder: {
    height: 180,
    backgroundColor: "#E9E7FF",
    justifyContent: "center",
    alignItems: "center",
  },

  memoryBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  memoryBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  cardEmoji: {
    fontSize: 70,
  },

  cardContent: {
    padding: 18,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    color: "#222222",
  },

  date: {
    marginTop: 7,
    fontSize: 13,
    color: "#999999",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  location: {
    marginLeft: 5,
    fontSize: 13,
    color: "#666666",
  },

  description: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 21,
    color: "#666666",
  },

  emptyContainer: {
    alignItems: "center",
    marginTop: 100,
  },

  emptyEmoji: {
    fontSize: 60,
  },

  emptyTitle: {
    marginTop: 15,
    fontSize: 20,
    fontWeight: "700",
    color: "#333333",
  },

  emptyText: {
    marginTop: 8,
    color: "#888888",
  },

  emptyButton: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6C63FF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },

  emptyButtonText: {
    marginLeft: 7,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  addButton: {
    position: "absolute",
    right: 22,
    bottom: 85,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",

    elevation: 5,

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.2,
    shadowRadius: 6,
  },

  cardImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  tagsRow: {
    flexDirection: "row",
    marginTop: 12,
    gap: 8,
  },

  tag: {
    backgroundColor: "#E9E7FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },

  tagText: {
    color: "#6C63FF",
    fontSize: 11,
    fontWeight: "600",
  },
});
