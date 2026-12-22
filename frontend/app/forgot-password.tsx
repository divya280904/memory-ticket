import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../utils/firebase";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      Alert.alert("Reset Password", "Please enter your email.");
      return;
    }

    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, cleanEmail);
      Alert.alert(
        "Check your email",
        "A password reset link has been sent to your email address.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error: any) {
      console.error("Reset password error:", error);
      Alert.alert("Error", error.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </Pressable>
        </View>

        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>Enter your email to receive a password reset link.</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#777" />
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>
        </View>

        <Pressable style={[styles.resetButton, loading && styles.resetButtonDisabled]} onPress={handleReset} disabled={loading}>
          <Text style={styles.resetButtonText}>{loading ? "Sending..." : "Send Reset Link"}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F7FC" },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  header: { marginBottom: 24 },
  backButton: { alignSelf: "flex-start", padding: 4 },
  title: { fontSize: 28, fontWeight: "700", color: "#222", marginBottom: 8 },
  subtitle: { fontSize: 15, color: "#777", marginBottom: 35 },
  inputGroup: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: "600", color: "#333", marginBottom: 8 },
  inputContainer: { height: 54, borderWidth: 1, borderColor: "#E0E0E0", borderRadius: 14, backgroundColor: "#FFF", flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  input: { flex: 1, marginLeft: 12, fontSize: 15, color: "#222" },
  resetButton: { height: 54, backgroundColor: "#6C63FF", borderRadius: 14, justifyContent: "center", alignItems: "center" },
  resetButtonDisabled: { opacity: 0.7 },
  resetButtonText: { color: "#FFF", fontSize: 17, fontWeight: "700" },
});
