import { useState, useCallback } from "react";
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, router } from "expo-router";
import { getTicketsFromServer, getAITemplates } from "../../utils/api";
import { auth } from "../../utils/firebase";
import { useTheme } from "../../context/ThemeContext";

export default function ProfileScreen() {
  const { theme } = useTheme();
  const [memoryCount, setMemoryCount] = useState(0);
  const [templateCount, setTemplateCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  const user = auth.currentUser;

  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const [tickets, templates] = await Promise.all([
        getTicketsFromServer(),
        getAITemplates(),
      ]);
      setMemoryCount(tickets.length);
      setTemplateCount(templates.length);
    } catch (error) {
      console.error("Failed to load profile stats", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await auth.signOut();
            router.replace("/login");
          } catch (error) {
            Alert.alert("Error", "Could not sign out.");
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.profileSection}>
          <View style={[styles.avatar, { backgroundColor: theme.primary, shadowColor: theme.primary }]}>
            <Text style={styles.avatarText}>
              {user?.email ? user.email.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <Text style={[styles.nameText, { color: theme.text }]}>
            {user?.displayName || "Memory Keeper"}
          </Text>
          <Text style={[styles.emailText, { color: theme.textMuted }]}>
            {user?.email || "No email available"}
          </Text>
        </View>

        <View style={[styles.statsContainer, { backgroundColor: theme.card, shadowColor: theme.icon }]}>
          <View style={styles.statBox}>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <Text style={[styles.statNumber, { color: theme.text }]}>{memoryCount}</Text>
            )}
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>Memories</Text>
          </View>

          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />

          <View style={styles.statBox}>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <Text style={[styles.statNumber, { color: theme.text }]}>{templateCount}</Text>
            )}
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>AI Templates</Text>
          </View>
        </View>

        <View style={[styles.menuContainer, { backgroundColor: theme.card, shadowColor: theme.icon }]}>
          <Pressable style={[styles.menuItem, { borderBottomColor: theme.border }]} onPress={() => router.push("/edit-profile")}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBox, { backgroundColor: theme.primaryLight }]}>
                <Ionicons name="person-outline" size={20} color={theme.primary} />
              </View>
              <Text style={[styles.menuItemText, { color: theme.text }]}>Edit Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.border} />
          </Pressable>

          <Pressable style={[styles.menuItem, { borderBottomColor: theme.border }]} onPress={() => router.push("/preferences")}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBox, { backgroundColor: theme.primaryLight }]}>
                <Ionicons name="settings-outline" size={20} color={theme.primary} />
              </View>
              <Text style={[styles.menuItemText, { color: theme.text }]}>Preferences</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.border} />
          </Pressable>

          <Pressable style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBox, { backgroundColor: "rgba(255, 77, 109, 0.1)" }]}>
                <Ionicons name="log-out-outline" size={20} color="#FF4D6D" />
              </View>
              <Text style={[styles.menuItemText, { color: "#FF4D6D" }]}>Sign Out</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.border} />
          </Pressable>
        </View>
      </View>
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
    backgroundColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#222",
  },
  content: {
    padding: 20,
  },
  profileSection: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#6C63FF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  nameText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#222",
    marginBottom: 4,
  },
  emailText: {
    fontSize: 14,
    color: "#777",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 20,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "800",
    color: "#222",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: "#777",
    fontWeight: "600",
  },
  statDivider: {
    width: 1,
    backgroundColor: "#EAEAEA",
  },
  menuContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F4F4F4",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#F4F2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
});