import { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../context/AuthContext";

export default function SplashScreen() {
  const { user, loading: authLoading } = useAuth();
  useEffect(() => {
    if (authLoading) return;

    const timer = setTimeout(() => {
      if (user) {
        router.replace("/(tabs)");
      } else {
        router.replace("/onboarding");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [authLoading, user]);

  return (
    <View style={styles.container}>
      <View style={styles.ticket}>
        <Text style={styles.emoji}>🎟️</Text>

        <Text style={styles.title}>Memory Ticket</Text>

        <Text style={styles.subtitle}>
          Keep your moments.{"\n"}
          Keep your memories.
        </Text>
      </View>

      <Text style={styles.loading}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  ticket: {
    backgroundColor: "#FFFFFF",
    width: "90%",
    paddingVertical: 40,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignItems: "center",
  },

  emoji: {
    fontSize: 60,
    marginBottom: 16,
  },

  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#6C63FF",
  },

  subtitle: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: "#666666",
  },

  loading: {
    position: "absolute",
    bottom: 50,
    color: "#FFFFFF",
    fontSize: 14,
  },
});