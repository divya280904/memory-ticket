import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";

import { auth } from "../utils/firebase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      Alert.alert("Login", "Please enter your email.");
      return;
    }

    if (!password) {
      Alert.alert("Login", "Please enter your password.");
      return;
    }

    if (!cleanEmail.includes("@")) {
      Alert.alert("Login", "Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password,
      );

      const user = userCredential.user;

      // Get Firebase ID token
      const token = await user.getIdToken();

      console.log("🔥 FIREBASE ID TOKEN:");
      console.log(token);

      console.log("Firebase login successful");
      console.log("UID:", user.uid);
      console.log("Token exists:", !!token);

      Alert.alert("Welcome back! 👋", "Login successful.", [
        {
          text: "Continue",
          onPress: () => {
            router.replace("/(tabs)");
          },
        },
      ]);
    } catch (error: any) {
      console.error("Login error:", error);

      let message = "Something went wrong. Please try again.";

      if (error?.code === "auth/invalid-credential") {
        message = "Invalid email or password.";
      } else if (error?.code === "auth/user-not-found") {
        message = "No account found with this email.";
      } else if (error?.code === "auth/wrong-password") {
        message = "Incorrect password.";
      } else if (error?.code === "auth/invalid-email") {
        message = "Invalid email address.";
      }

      Alert.alert("Login Failed", message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert(
      "Google Login",
      "Google authentication requires native SDK configuration and is coming soon."
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* LOGO */}

        <View style={styles.logoContainer}>
          <Text style={styles.logo}>🎟️</Text>
        </View>

        {/* HEADING */}

        <Text style={styles.title}>Welcome Back! 👋</Text>

        <Text style={styles.subtitle}>Continue your memory journey</Text>

        {/* EMAIL */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#777777" />

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>
        </View>

        {/* PASSWORD */}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#777777" />

            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#999999"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <Pressable
              onPress={() => setShowPassword((current) => !current)}
              disabled={loading}
            >
              <Ionicons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={21}
                color="#777777"
              />
            </Pressable>
          </View>
        </View>

        {/* FORGOT PASSWORD */}

        <Pressable
          style={styles.forgotButton}
          onPress={() => router.push("/forgot-password")}
          disabled={loading}
        >
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </Pressable>

        {/* LOGIN */}

        <Pressable
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </Pressable>

        {/* DIVIDER */}

        <View style={styles.dividerContainer}>
          <View style={styles.divider} />

          <Text style={styles.orText}>OR</Text>

          <View style={styles.divider} />
        </View>

        {/* GOOGLE */}

        <Pressable
          style={styles.googleButton}
          onPress={handleGoogleLogin}
          disabled={loading}
        >
          <Text style={styles.googleIcon}>G</Text>

          <Text style={styles.googleText}>Continue with Google</Text>
        </Pressable>

        {/* REGISTER */}

        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Don't have an account?</Text>

          <Pressable
            onPress={() => router.push("/register")}
            disabled={loading}
          >
            <Text style={styles.registerLink}>Register</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },

  logo: {
    fontSize: 55,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#222222",
    textAlign: "center",
  },

  subtitle: {
    marginTop: 8,
    fontSize: 15,
    color: "#777777",
    textAlign: "center",
    marginBottom: 35,
  },

  inputGroup: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 8,
  },

  inputContainer: {
    height: 54,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },

  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: "#222222",
  },

  forgotButton: {
    alignSelf: "flex-end",
    marginBottom: 25,
  },

  forgotText: {
    color: "#6C63FF",
    fontSize: 14,
    fontWeight: "600",
  },

  loginButton: {
    height: 54,
    backgroundColor: "#6C63FF",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  loginButtonDisabled: {
    opacity: 0.7,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 28,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#DDDDDD",
  },

  orText: {
    marginHorizontal: 14,
    color: "#999999",
    fontSize: 13,
  },

  googleButton: {
    height: 54,
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  googleIcon: {
    fontSize: 20,
    fontWeight: "700",
    marginRight: 10,
    color: "#4285F4",
  },

  googleText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333333",
  },

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
  },

  registerText: {
    color: "#777777",
    fontSize: 14,
  },

  registerLink: {
    color: "#6C63FF",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 5,
  },
});
